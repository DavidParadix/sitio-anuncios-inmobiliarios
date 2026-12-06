<script type="module">
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyC9mnm-xbW5HKwkqb2jHxhSG3hLDFNayXE",
    authDomain: "anuncios-71f77.firebaseapp.com",
    projectId: "anuncios-71f77",
    storageBucket: "anuncios-71f77.firebasestorage.app",
    messagingSenderId: "1065863841878",
    appId: "1:1065863841878:web:e8cc310a60c4216a3ed3f7",
    measurementId: "G-1KQ9BENJMM"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);
</script>
