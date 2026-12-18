// Runs Prisma migrations only for production deploys, so preview deployments
// can never alter the production database schema.
import { execSync } from "node:child_process";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
run("npx prisma generate");
if (process.env.VERCEL_ENV === "production") run("npx prisma migrate deploy");
else console.log(`Skipping migrations (VERCEL_ENV=${process.env.VERCEL_ENV ?? "local"})`);
run("npx next build");
