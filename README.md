# RPI (Athawale) – Tamil Nadu

English and Tamil public website for Vercel. Run `npm ci` and `npm run build` with Node 22. The output directory is `dist`.

Vercel serves the registration form and downloads. The membership API validates Google identity tokens for the web client configured in GOOGLE_CLIENT_ID on the portal. Authorize https://rpoathawale.vercel.app as a JavaScript origin. Members sign in exclusively with Google. Older member records remain separate. No client secret is required.

No member records, uploaded photos, server secrets or database exports belong in this repository.
