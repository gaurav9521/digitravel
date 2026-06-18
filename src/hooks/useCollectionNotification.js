// // src/hooks/useCollectionNotification.js
// import { useEffect } from 'react';
// import { useCollection } from 'react-firebase-hooks/firestore';
// import { collection } from 'firebase/firestore';
// import { textdb } from '../firebase';

// const useCollectionNotification = (collectionName, storageKey, notificationTitle, notificationBody, iconUrl) => {
//   const [snapshot, loading, error] = useCollection(collection(textdb, collectionName));

//   useEffect(() => {
//     if (snapshot) {
//       // Get stored count (or default to 0)
//       const storedCount = parseInt(localStorage.getItem(storageKey)) || 0;
//       const currentCount = snapshot.docs.length;
//       if (currentCount > storedCount) {
//         // Send browser notification if permission is granted
//         if (Notification.permission === 'granted') {
//           new Notification(notificationTitle, {
//             body: notificationBody,
//             icon: iconUrl,
//           });
//         }
//         // Play a sound
//         const audio = new Audio('/notification.mp3');
//         audio.play().catch((err) => console.error("Audio play error:", err));
//         // Optionally, show a toast as well
//         // Update stored count
//         localStorage.setItem(storageKey, currentCount);
//       } else {
//         // Ensure the stored count is always updated
//         localStorage.setItem(storageKey, currentCount);
//       }
//     }
//   }, [snapshot, storageKey, notificationTitle, notificationBody, iconUrl]);

//   return { snapshot, loading, error };
// };

// export default useCollectionNotification;
