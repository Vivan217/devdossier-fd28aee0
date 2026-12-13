# Architecture rules

- Keep upgrade checkout provider-neutral and resume pending profile generation only from the confirmed Pro plan state, so an unimplemented payment action cannot bypass quotas.
- Keep rolling quota counting and next-slot reset exclusively in get_quota_status; can_generate delegates and both quota screens refresh that RPC to prevent stale or timezone-dependent limits.
- Resolve public profile branding through the visibility-checked profile_hides_branding boolean RPC, not the viewer's plan, to avoid exposing owner account details.
- Keep regional prices in one shared config and derive the default currency from the browser timezone, so pricing stays consistent across the landing page and upgrade dialog.
