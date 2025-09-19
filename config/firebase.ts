import { initializeApp } from "firebase/app";
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getDatabase } from "firebase/database";

import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCJFtRWcVeLygIE08DX57EPgdwaIKlcK28",
  authDomain: "iot-app-c955d.firebaseapp.com",
  projectId: "iot-app-c955d",
  storageBucket: "iot-app-c955d.firebasestorage.app",
  messagingSenderId: "525200182307",
  appId: "1:525200182307:web:bb5ecc7cdf3b7cd661b596",
  databaseURL: "https://iot-app-c955d-default-rtdb.firebaseio.com",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const database = getDatabase(app);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

export default app;

/*
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
 
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
*/

// AIzaSyC9LAZCg0o_1MBFDbR0T8aEzuVTsDNgbQM