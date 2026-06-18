// const functions = require('firebase-functions');
// const admin = require('firebase-admin');

// // Initialize the Admin SDK with default credentials from your service account.
// admin.initializeApp();

// // Cloud Function: Trigger when a new document is created in "Quotes" collection.
// exports.sendPushOnNewQuote = functions.firestore
//   .document('Quotes/{quoteId}')
//   .onCreate(async (snap, context) => {
//     const newQuote = snap.data();
//     // Create a payload for the push notification.
//     const payload = {
//       notification: {
//         title: 'New Enquiry Received',
//         body: `New enquiry from ${newQuote.fullName}`,
//         icon: '/icon.png',  
//       },
//     };

//     try {
    
//       await admin.messaging().sendToTopic('quotes', payload);
//       console.log('Push notification sent successfully.');
//       return null;
//     } catch (error) {
//       console.error('Error sending push notification:', error);
//       return null;
//     }
//   });
