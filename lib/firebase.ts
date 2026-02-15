import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyAuilV3oXUr1_9NdbYj170q1FBqpuO_Ke4",
    authDomain: "giveaway-4660a.firebaseapp.com",
    projectId: "giveaway-4660a",
    storageBucket: "giveaway-4660a.firebasestorage.app",
    messagingSenderId: "943370402359",
    appId: "1:943370402359:web:35ff2cc16ef016a4969db2",
    measurementId: "G-LBS0Q9X4XQ"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
