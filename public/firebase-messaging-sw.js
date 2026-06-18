// // firebase-messaging-sw.js
// importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
// importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

// firebase.initializeApp({
//     apiKey: "AIzaSyAt9p3BGKBeNSF26npq2QELA3GIBMToScU",
//     authDomain: "raktdaan-7a169.firebaseapp.com",
//     databaseURL: "https://raktdaan-7a169-default-rtdb.firebaseio.com",
//     projectId: "raktdaan-7a169",
//     storageBucket: "raktdaan-7a169.appspot.com",
//     messagingSenderId: "116685109840",
//     appId: "1:116685109840:web:e1fa668c364e4c53fd6f55",
// });

// const messaging = firebase.messaging();

// // This function is triggered when a push notification is received in the background.
// messaging.onBackgroundMessage((payload) => {
//   console.log('[firebase-messaging-sw.js] Received background message ', payload);
//   const notificationTitle = payload.notification.title;
//   const notificationOptions = {
//     body: payload.notification.body,
//     icon: '/icon.png',  
//   };
//   self.registration.showNotification(notificationTitle, notificationOptions);
// });
