# Security policy

## Reporting a vulnerability
Please report suspected vulnerabilities privately through GitHub's **Security → Report a vulnerability** form on this repository. Do not open a public issue. We aim to acknowledge reports within 3 business days.

## Practices in this project
- Passwords are hashed with bcrypt (cost 11); sessions are signed JWTs in `HttpOnly`, `SameSite=Lax`, `Secure` cookies.
- Login/sign-up are throttled; the login path performs a hash comparison even for unknown emails to avoid user enumeration.
- All input is validated with Zod; database access goes through Prisma (parameterised queries).
- Double-booking is prevented by a PostgreSQL exclusion constraint, not just application code.
- Strict security headers (CSP, HSTS, X-Frame-Options, Referrer-Policy) are set in `next.config.mjs`.
- Razorpay checkout results and webhooks are verified with HMAC-SHA256 signatures (constant-time comparison); UPI, card and bank details never touch this server. Late payments for expired holds are refunded automatically.
- CSV exports neutralise spreadsheet formula injection.
