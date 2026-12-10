import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyC9mnm-xbW5HKwkqb2jHxhSG3hLDFNayXE",
  authDomain: "anuncios-71f77.firebaseapp.com",
  projectId: "anuncios-71f77",
  storageBucket: "anuncios-71f77.firebasestorage.app",
  messagingSenderId: "1065863841878",
  appId: "1:1065863841878:web:e8cc310a60c4216a3ed3f7"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Ajusta esta URL cuando subas api-php a tu servidor PHP
export const API_PHP_BASE = "https://tudominio.com/api-php";
