# Closing this address

The supervision screens also run inside the coordinators' app («הדרכות» → «הדרכות שוטפות»), behind its personal
logins (ezone-coordinators, `docs/supervision-module.md`). Both use the same Sheet and the same Apps Script.

While this service has no `MOVED_TO_URL`, it stays open to anyone who has its code.

## Close it (after the new screen was checked and the trainings lead has a login)

Railway → ezone-hadrachot → Variables → add `MOVED_TO_URL` = the coordinators' app address.

- Pages redirect there. Login and data calls answer 410 and never reach the Sheet, also from a page left open.
- `/healthz` keeps answering, so the Railway health check stays green.

## Open it again

Remove the variable. The redirect is never cached.

Do not delete this service's Apps Script or Sheet: the new screen and the staffing app use them.
