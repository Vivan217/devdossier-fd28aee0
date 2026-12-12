-- Integration checks against this draft's example rows; all changes roll back.
BEGIN;
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
DO $$
DECLARE u uuid; other uuid; ids uuid[]; q record; profile_name text;
BEGIN
 SELECT array_agg(id ORDER BY created_at) INTO ids FROM public.generation_log;
 IF array_length(ids, 1) < 3 THEN RAISE EXCEPTION 'Quota integration tests require at least three example generation rows'; END IF;
 SELECT user_id, github_username INTO u, profile_name FROM public.generation_log WHERE id = ids[1];
 SELECT user_id INTO other FROM public.user_accounts WHERE user_id <> u LIMIT 1;
 PERFORM set_config('request.jwt.claim.sub', u::text, true);
 UPDATE public.user_accounts SET plan = 'free', pro_until = NULL;
 UPDATE public.generation_log SET user_id = u, created_at = now() - interval '25 hours' WHERE id = ANY(ids);
 UPDATE public.generation_log SET created_at = now() - interval '24 hours' WHERE id = ids[1];
 UPDATE public.generation_log SET created_at = now() - interval '23 hours' WHERE id = ids[2];
 UPDATE public.generation_log SET created_at = now() - interval '1 hour' WHERE id = ids[3];
 SELECT * INTO q FROM public.get_quota_status(u);
 IF q.used_today <> 2 OR q.daily_limit <> 3 OR q.resets_at <> now() + interval '1 hour' OR NOT public.can_generate(u) THEN RAISE EXCEPTION 'Strict 24-hour boundary / oldest reset failed'; END IF;
 UPDATE public.generation_log SET created_at = now() - interval '1 minute' WHERE id = ids[1];
 SELECT * INTO q FROM public.get_quota_status(u);
 IF q.used_today <> 3 OR public.can_generate(u) THEN RAISE EXCEPTION 'Third free generation must block'; END IF;
 PERFORM set_config('TimeZone', 'Asia/Kolkata', true);
 SELECT * INTO q FROM public.get_quota_status(u);
 IF q.used_today <> 3 THEN RAISE EXCEPTION 'IST must not change the count'; END IF;
 UPDATE public.generation_log SET created_at = now() - interval '24 hours' WHERE id = ids[2];
 SELECT * INTO q FROM public.get_quota_status(u);
 IF q.used_today <> 2 OR NOT public.can_generate(u) THEN RAISE EXCEPTION 'Quota must renew when the oldest entry expires'; END IF;
 IF public.profile_hides_branding(profile_name) THEN RAISE EXCEPTION 'Free owners must show branding'; END IF;
 UPDATE public.user_accounts SET plan = 'pro', pro_until = now() + interval '1 day' WHERE user_id = u;
 SELECT * INTO q FROM public.get_quota_status(u);
 IF q.daily_limit <> -1 OR q.resets_at IS NOT NULL OR NOT public.can_generate(u) THEN RAISE EXCEPTION 'Active Pro must be unlimited'; END IF;
 PERFORM set_config('request.jwt.claim.sub', '', true);
 IF NOT public.profile_hides_branding(profile_name) THEN RAISE EXCEPTION 'Anonymous visitors must not see active Pro owner branding'; END IF;
 PERFORM set_config('request.jwt.claim.sub', other::text, true);
 IF NOT public.profile_hides_branding(profile_name) THEN RAISE EXCEPTION 'Other viewers must use the owner plan'; END IF;
 UPDATE public.user_accounts SET pro_until = now() - interval '1 minute' WHERE user_id = u;
 IF public.profile_hides_branding(profile_name) THEN RAISE EXCEPTION 'Expired Pro must show branding'; END IF;
 BEGIN
   PERFORM public.get_quota_status(u);
   RAISE EXCEPTION 'Cross-user quota access allowed';
 EXCEPTION WHEN raise_exception THEN
   IF SQLERRM <> 'Forbidden' THEN RAISE; END IF;
 END;
 RAISE NOTICE 'PASS: boundaries, 3/day, rolling renewal, IST, Pro, owner branding, and cross-user guard';
END $$;
ROLLBACK;