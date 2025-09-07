// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyANPArsoEAA37b7Yncm5kacYELrptR7U8k",
  authDomain: "cardamom-farm-flow.firebaseapp.com",
  projectId: "cardamom-farm-flow",
  storageBucket: "cardamom-farm-flow.appspot.com",
  messagingSenderId: "694518790545",
  appId: "1:694518790545:web:a6da1f407ed70e76098230",
  measurementId: "G-N04X19CZ7M"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

// Initialize Analytics only on the client side
if (typeof window !== 'undefined') {
  getAnalytics(app);
}

export { app, db };
