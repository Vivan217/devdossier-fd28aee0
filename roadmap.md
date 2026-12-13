# Remove Razorpay

- [x] Remove checkout script, flows, diagnostics, and provider wording; retain pricing with a placeholder toast.
- [x] Resume pending generation from confirmed Pro plan state while retaining quota gating.
- [ ] Remove both function sources and stop their deployed draft endpoints.
- [ ] Verify placeholder behavior, quota gating, Pro resumption, and app errors; commit changes.

Database definitions, migrations, and generated types remain unchanged.

# Rolling quota + profile badge

- [x] Centralize the 3-generation rolling 24-hour count and next reset on the server.
- [x] Refresh Dashboard and Generate quota state and show the reset countdown.
- [x] Show public profile branding unless a profile owner has an active Pro plan.
- [x] Test server boundaries and badge rules, verify the signed-in flow, and commit only this request.

Earlier payment-removal tasks are outside this request and remain untouched.

# Sharing, AI narrative, and regional pricing

- [ ] Copy direct public profile URLs from every share-copy action, not the redirect HTML endpoint.
- [ ] Generate and display AI narratives for every plan without changing quota checks.
- [ ] Add shared INR/USD pricing config, timezone default, manual toggle, landing pricing, and upgrade dialog prices.
- [ ] Test direct share URLs and both regional price mappings; verify preview output and commit changes.
