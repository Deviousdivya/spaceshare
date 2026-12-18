# Contributing

1. Fork and create a feature branch (`feat/...`, `fix/...`).
2. `cp .env.example .env && docker compose up -d db && npm install && npx prisma migrate deploy && npm run db:seed`.
3. Make your change with tests where logic is involved (`npm test`).
4. Ensure `npm run typecheck && npm run lint && npm run build` pass — CI runs the same checks.
5. Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:` …) and open a pull request.

Schema changes need a Prisma migration (`npm run db:migrate`) committed with the change. Production deploys run `prisma migrate deploy` automatically; previews do not.
