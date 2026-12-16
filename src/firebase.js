import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAiEcSGzLkibU6OjKjKm2rppVm6QG3aXLg",
  authDomain: "my-shop-dd1e3.firebaseapp.com",
  projectId: "my-shop-dd1e3",
  storageBucket: "my-shop-dd1e3.firebasestorage.app",
  messagingSenderId: "379823221553",
  appId: "1:379823221553:web:bdd0513283a163e0559e10"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
