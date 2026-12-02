// Firebase Yapılandırması
// Kendi Firebase Console (https://console.firebase.google.com/) projenizden aldığınız bilgileri buraya yapıştırın.
// Firestore Database'i "Test Mode" (veya uygun güvenlik kuralları) ile aktif etmeyi unutmayın.

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

let db = null;
let isFirebaseConfigured = false;

try {
  if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "YOUR_API_KEY") {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    isFirebaseConfigured = true;
  }
} catch (err) {
  console.warn("Firebase başlatılamadı:", err);
}
