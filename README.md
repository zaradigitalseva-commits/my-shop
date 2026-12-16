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
