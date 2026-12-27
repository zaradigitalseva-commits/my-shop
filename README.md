# MY SHOP

Private billing and accounts application for shopkeepers.

## Firebase

- Firebase project: `my-shop-dd1e3`
- Firestore rules: `firestore.rules`
- Firebase CLI config: `firebase.json`

Deploy Firestore rules from this repository:

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules --project my-shop-dd1e3
```

The Super Admin email configured in the Firestore rules is
`zaradigitalseva@gmail.com`.

## Important

- Enable Google sign-in in Firebase Authentication.
- Add the deployed Vercel hostname to Firebase Authentication authorized domains.
- These rules isolate each shop's private subcollections under `shops/{shopId}`.
- Add explicit rules before introducing any top-level collections.


## Firebase App Check and abuse protection

App Check support is optional in the client until the reCAPTCHA v3 site key is configured. Set the Vercel environment variable `VITE_FIREBASE_APPCHECK_RECAPTCHA_KEY` for Preview and Production to the same reCAPTCHA v3 site key registered in Firebase App Check for the `my-shop-dd1e` web app. Redeploy the relevant environment after setting it.

In Firebase Console, open App Check for project `my-shop-dd1e`, register the web app with reCAPTCHA v3, and monitor valid requests before enabling enforcement for Cloud Firestore. Enable enforcement only after confirming production traffic is receiving valid App Check tokens. Do not enforce App Check while the site key is missing or while legitimate users are still failing validation.

Firestore Rules already restrict registration creation to the signed-in owner, require a pending status and validated fields, deny collection listing for public referral codes, and isolate shop records by owner. Firebase Authentication also applies provider-side abuse controls. A hard per-IP/per-device registration rate limit cannot be securely implemented in a browser-only client; it requires a trusted server endpoint or Cloud Function with App Check and server-side throttling. Do not rely on localStorage timers as a security boundary.
