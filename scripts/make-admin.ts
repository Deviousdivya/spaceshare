/* Usage: npx tsx scripts/make-admin.ts someone@example.com */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const email = process.argv[2]?.toLowerCase();
if (!email) { console.error("Provide an email address"); process.exit(1); }
db.user.update({ where: { email }, data: { role: "ADMIN" } })
  .then((u) => console.log(`${u.email} is now an admin`))
  .catch(() => { console.error("User not found"); process.exitCode = 1; })
  .finally(() => db.$disconnect());
