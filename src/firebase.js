import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";

const firebaseConfig = {
  apiKey: "AIzaSyAiEcSGzLkibU6OjKjKm2rppVm6QG3aXLg",
  authDomain: "my-shop-dd1e3.firebaseapp.com",
  projectId: "my-shop-dd1e3",
  storageBucket: "my-shop-dd1e3.firebasestorage.app",
  messagingSenderId: "379823221553",
  appId: "1:379823221553:web:bdd0513283a163e0559e10"
};

const app = initializeApp(firebaseConfig);

// App Check stays optional until the site key is configured in Vercel and
// the matching reCAPTCHA v3 provider is registered in Firebase Console.
const appCheckSiteKey = import.meta.env.VITE_FIREBASE_APPCHECK_RECAPTCHA_KEY;
export const appCheck = appCheckSiteKey
  ? initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(appCheckSiteKey),
      isTokenAutoRefreshEnabled: true
    })
  : null;

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
