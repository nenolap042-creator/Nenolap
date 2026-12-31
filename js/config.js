// 1. Firebase package se functional imports (Vite ke liye sabse best)
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js"; // <-- YE IMPORTS MISSING THE!

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCBVhWUbCiUKcOpA_WJzeCBKb1lCdh9I0E",
    authDomain: "nenolap.firebaseapp.com",
    projectId: "nenolap",
    storageBucket: "nenolap.firebasestorage.app",
    messagingSenderId: "820506561101",
    appId: "1:820506561101:web:7d38f4e6ebde272a962a04",
    measurementId: "G-HZXDDC38XP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Firestore and export
export const db = getFirestore(app);

// app.js (classic script) ke liye global bridge
window.firebaseApp = app;
window.db = db;
window.doc = doc;
window.getDoc = getDoc;
window.setDoc = setDoc;