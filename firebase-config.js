// Firebase Yapılandırması (webrtcoyungerizekali)
const firebaseConfig = {
  apiKey: "AIzaSyD8uZJSDLBQCHGjtQFTkrHTEtxIVbOH6s4",
  authDomain: "webrtcoyungerizekali.firebaseapp.com",
  databaseURL: "https://webrtcoyungerizekali-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "webrtcoyungerizekali",
  storageBucket: "webrtcoyungerizekali.firebasestorage.app",
  messagingSenderId: "249942258044",
  appId: "1:249942258044:web:03b1de4b5321083c6874f9",
  measurementId: "G-1XBJ3BHMXB"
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
