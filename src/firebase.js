import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Replace with your actual Firebase project config
const firebaseConfig = {
    apiKey: "AIzaSyAl30oxZKLrNKMT7eicoS3mC3-83r-cVWU",
    authDomain: "jewellery-inventory-system.firebaseapp.com",
    projectId: "jewellery-inventory-system",
    storageBucket: "jewellery-inventory-system.firebasestorage.app",
    messagingSenderId: "806874187622",
    appId: "1:806874187622:web:0272099642d5f95040aaa7",
    measurementId: "G-QD4L3711YQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
