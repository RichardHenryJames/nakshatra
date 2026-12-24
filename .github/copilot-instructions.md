# Nakshatra

Read [HANDOFF.md](../HANDOFF.md) before starting work: it holds the goals, decisions, status, commands and open items.
Keep it up to date when any of those change.

- Run `npm run typecheck`, `npm run lint`, `npm test`, then `npm run build` and `npm run test:e2e` before deploying.
- Never commit `keystore/`, `keystore.properties` or any key. The repository is public.
- UI text lives in `src/i18n` and `src/content` in English and Hindi; keep both in step. Write Hindi natively,
  never translated word for word (see "How Hindi is written" in HANDOFF).
