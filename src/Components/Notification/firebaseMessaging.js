// // firebaseMessaging.js
// import { getToken, onMessage } from 'firebase/messaging';
// import { messaging } from '../firebase';

// export const requestForToken = async () => {
//     try {
//       const currentToken = await getToken(messaging, {
//         vapidKey: 'BAjZ2aCXCz6MeVFhIULblyQGRxUd2jfSARDrpb8aBpE1esgYdK5JB6PEa1XvDEoVVEmgVVP5RCmHjPDp_wznwBg',  // Replace with your public VAPID key
//       });
//       if (currentToken) {
//         console.log('FCM Token:', currentToken);
//         // You should send this token to your backend to store it for future notifications.
//         return currentToken;
//       } else {
//         console.log('No registration token available.');
//         return null;
//       }
//     } catch (error) {
//       console.error('Error getting token:', error);
//       return null;
//     }
//   };
  
//   export const onMessageListener = () =>
//     new Promise((resolve, reject) => {
//       onMessage(messaging, (payload) => {
//         resolve(payload);
//       }, (err) => {
//         reject(err);
//       });
//   });