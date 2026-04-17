import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDNtIzsH3I1Sm9UwUlzhtBJGPxG93R-OxA",
  authDomain: "challenge-300-2026.firebaseapp.com",
  projectId: "challenge-300-2026",
  storageBucket: "challenge-300-2026.firebasestorage.app",
  messagingSenderId: "202275413153",
  appId: "1:202275413153:web:ce6ee66c69f3d4f9e2a4e0",
  measurementId: "G-V3HNK9FPJE"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
