# Security architecture: how the production site will be built

This is the plan for the real build. The demo already shows several of these protections (listed at the end).

## 1. Accounts and sign-in
| Who | How they sign in | Extra protection |
|---|---|---|
| Clients | Passkey (Face ID / Touch ID), Apple, Google, or an email link | Optional; nothing sensitive is stored |
| Consignors | Passkey or a one-time email link | Can see only their own items, earnings and documents |
| Staff | Passkey **plus required two-step verification** | Role-based permissions; new-device alerts |
| Owner | Passkey **plus required two-step verification** | The only role that can approve payouts or export data |

- No passwords to steal or reuse. Login attempts are rate-limited and the account locks after repeated failures.
- Sessions sign out automatically after 30 minutes of inactivity. The owner can sign out ("revoke") any device remotely.
- **Least privilege:** each role sees only what it needs (see the permissions grid in the demo's Security Center).

## 2. Payments and money
- Card payments go **directly to the payment provider** (Stripe or Shopify Payments). Card numbers never touch our servers, which keeps the store within the payment card industry's (PCI DSS) lightest compliance level (SAQ A).
- Consignor bank details are held by the payment provider's payouts service. We store only the last 4 digits.
- Each payout run needs the owner's approval, and every payout is recorded in the audit log.
- Tax forms (W-9s and year-end statements) go in encrypted storage. Confirm the reporting rules with the store's accountant.

## 3. Website and infrastructure
- HTTPS everywhere with TLS 1.3, plus HSTS preload so browsers always use the secure connection.
- Security headers: Content-Security-Policy (CSP), X-Frame-Options/frame-ancestors, X-Content-Type-Options, Referrer-Policy, Permissions-Policy.
- A web application firewall and bot protection on login, checkout and forms.
- Protection against the OWASP Top 10 (the most common web attacks): input validation, output encoding, parameterized database queries, CSRF tokens, safe file uploads (type and size checks, and photo location data removed).
- Secrets live in the hosting provider's encrypted vault, never in code.
- Automated scanning for vulnerable dependencies on every code change.

## 4. Data and privacy
- Collect only what's needed. Client and consignor data is encrypted at rest.
- Encrypted nightly backups, kept for 30 days. Restoring from backup is tested every quarter.
- A tamper-evident audit log records sign-ins, price changes, payouts and data exports.
- Privacy policy, terms, an e-signed consignor agreement, a cookie notice, and a way for people to export or delete their data.

## 5. Accessibility and compliance
- Meets WCAG 2.2 AA: keyboard navigation, screen-reader labels, color contrast, and reduced motion for people who turn off animations.
- Reviewed against the OWASP Application Security Verification Standard (ASVS) Level 2 before launch.

## 6. Operations
- Uptime and error monitoring, with alerts sent to the owner.
- An incident response checklist and an annual security refresher for staff.
- Professional penetration test before launch (recommended).

---

### Already in the demo
- A strict **Content-Security-Policy** that allows no outside scripts and no data sent anywhere, plus a referrer policy
- Every piece of user input is escaped, and search, forms and chat have length limits
- Photo uploads stay on the device and use temporary preview links
- Demo sign-in sessions expire automatically (sessionStorage with a 30-minute limit)
- Mockups of the passkey and two-step verification sign-in, session revoking, the permissions grid and the audit log
- Respects the reduced-motion setting, includes keyboard focus styles, ARIA labels, and a "skip to content" link
