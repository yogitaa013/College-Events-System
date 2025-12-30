  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
  import { getAuth } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
  import { getFirestore } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";


  const firebaseConfig = {
    apiKey: "AIzaSyBi80hnv8c9bxfQaJ4-5sgist0YMMkVe7A",
    authDomain: "college-events-system-9044f.firebaseapp.com",
    projectId: "college-events-system-9044f",
    storageBucket: "college-events-system-9044f.firebasestorage.app",
    messagingSenderId: "509069258394",
    appId: "1:509069258394:web:702c9a3f3cb8f592b97923"
  };

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  window.auth = auth;
  window.db = db;

