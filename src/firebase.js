import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

import { getMessaging } from "firebase/messaging";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBkl87g7Dpv-FeryHxYfzMpj6-fX1S5u7A",
  authDomain: "atripgo-5cdbd.firebaseapp.com",
  projectId: "tripgo-5cdbd",
  storageBucket: "tripgo-5cdbd.firebasestorage.app",
  messagingSenderId: "361067129857",
  appId: "1:361067129857:web:6b0a9b0500cedaac35a400"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const messaging = getMessaging(app);

export const auth = getAuth(app);
export const textdb = getFirestore(app); // Firestore
export const storage = getStorage(app); // Storage
export default app;
