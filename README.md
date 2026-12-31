# My Parents' Butler

One-page site with a contact form. Vue 3 and PrimeVue 4 on Firebase Hosting, plus one Cloud Function that emails form messages through Resend. No database: messages are emailed, not stored.

## Run it

```bash
npm install && npm --prefix functions install
npm run emulate   # contact function on :5055, writes emails to email-previews/ instead of sending
npm run dev       # page on :5180
npm test
```

## Deploy

- Pull request: builds, tests and gets its own preview link.
- Merge to `main`: deploys to staging.
- Production: run **Deploy to production** in the Actions tab. It copies staging to the live site and stops if any `data-placeholder` text is left.

Staging and production share one function, so form changes go live for both on merge.

## Settings

| Name | Where |
|---|---|
| `RESEND_API_KEY`, `CONTACT_TO` (inbox for form messages) | Google Secret Manager: `firebase functions:secrets:set NAME` |
| `GCP_IDENTITY_PROVIDER`, `GCP_DEPLOYER` (how GitHub signs in to Google, no stored key) | GitHub Actions variables |
| `FUNCTIONS_ENABLED` (`true` once the project has billing and both secrets) | GitHub Actions variable |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`, `VITE_RECAPTCHA_SITE_KEY`, `VITE_GA_MEASUREMENT_ID` | GitHub Actions variables (public values) |

PrimeVue stays on version 4. Version 5 needs a license key that is renewed every year.
