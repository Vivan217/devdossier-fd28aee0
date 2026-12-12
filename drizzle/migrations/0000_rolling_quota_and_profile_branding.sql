DROP FUNCTION public.get_quota_status(uuid);
CREATE FUNCTION public.get_quota_status(p_user_id uuid)
RETURNS TABLE(plan public.plan_tier, used_today integer, daily_limit integer, resets_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = public AS $$
DECLARE user_plan public.plan_tier; pro_exp timestamptz; used integer; oldest timestamptz;
BEGIN
 IF auth.uid() IS DISTINCT FROM p_user_id THEN RAISE EXCEPTION 'Forbidden'; END IF;
 SELECT ua.plan, ua.pro_until INTO user_plan, pro_exp FROM public.user_accounts ua WHERE ua.user_id = p_user_id;
 IF user_plan IS NULL OR user_plan <> 'pro' OR (pro_exp IS NOT NULL AND pro_exp <= now()) THEN user_plan := 'free'; END IF;
 SELECT count(*)::integer, min(g.created_at) INTO used, oldest FROM public.generation_log g
 WHERE g.user_id = p_user_id AND g.created_at > now() - interval '24 hours';
 RETURN QUERY SELECT user_plan, used, CASE WHEN user_plan = 'pro' THEN -1 ELSE 3 END,
 CASE WHEN user_plan = 'pro' THEN NULL::timestamptz ELSE oldest + interval '24 hours' END;
END; $$;
REVOKE ALL ON FUNCTION public.get_quota_status(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_quota_status(uuid) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.can_generate(p_user_id uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = public AS $$
DECLARE q record;
BEGIN
 SELECT * INTO q FROM public.get_quota_status(p_user_id);
 RETURN q.daily_limit < 0 OR q.used_today < q.daily_limit;
END; $$;
REVOKE ALL ON FUNCTION public.can_generate(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_generate(uuid) TO authenticated, service_role;
CREATE FUNCTION public.profile_hides_branding(p_username text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT EXISTS (
 SELECT 1 FROM public.profiles p WHERE p.github_username = p_username
 AND (p.is_public OR EXISTS (SELECT 1 FROM public.generation_log own WHERE own.github_username = p.github_username AND own.user_id = auth.uid()))
 AND EXISTS (SELECT 1 FROM public.generation_log g JOIN public.user_accounts a ON a.user_id = g.user_id
 WHERE g.github_username = p.github_username AND a.plan = 'pro' AND (a.pro_until IS NULL OR a.pro_until > now()))
 );
$$;
REVOKE ALL ON FUNCTION public.profile_hides_branding(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.profile_hides_branding(text) TO anon, authenticated, service_role;