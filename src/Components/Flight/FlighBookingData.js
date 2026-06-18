import React, { useState, useEffect } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, deleteDoc, doc } from 'firebase/firestore';
import { textdb } from '../firebase';
import Load from '../Load/Load';
import './FlighBookingData.css';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { requestForToken, onMessageListener } from '../Notification/firebaseMessaging';

const EnableAudioButton = ({ onEnabled }) => {
  const [enabled, setEnabled] = useState(false);

  const handleClick = () => {
    const audio = new Audio('/notification.mp3');
    audio.play()
      .then(() => {
        setEnabled(true);
        onEnabled(audio);
      })
      .catch(err => console.error("Audio play error:", err));
  };

  return (
    !enabled && (
      <button onClick={handleClick}>Enable Sound Notifications</button>
    )
  );
};

export const FlighBookingData = () => {
  const [quotes, loading, error] = useCollection(collection(textdb, 'Quotes'));
  const [selected, setSelected] = useState([]);
  const [audioEnabled, setAudioEnabled] = useState(null); // stores the audio object

  // Request FCM token and subscribe to foreground messages
  useEffect(() => {
    requestForToken().then((token) => {
      if (token) {
        console.log('FCM Token received in component:', token);
      }
    });
    
    onMessageListener()
      .then((payload) => {
        console.log('FCM foreground message received:', payload);
        toast.info("Push Notification: " + payload.notification.body, { autoClose: 3000 });
      })
      .catch((err) => console.log('FCM onMessage error: ', err));
  }, []);

  // Ask for local browser notification permission (optional)
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          console.log("Local Notification permission granted");
        }
      });
    }
  }, []);

  // When new enquiry arrives (based on Firestore count), show a local notification as well
  useEffect(() => {
    if (quotes) {
      const storedCount = parseInt(localStorage.getItem('prevQuoteCount')) || 0;
      const currentCount = quotes.docs.length;
      if (currentCount > storedCount) {
        if (Notification.permission === 'granted') {
          new Notification("New Enquiry", {
            body: "You have received a new enquiry!",
            icon: 'https://res.cloudinary.com/dr0fejvz3/image/upload/v1739873849/Aviana_gj7asl.png',
          });
        }
        // If audio is enabled, play the sound
        if (audioEnabled) {
          audioEnabled.play().catch((err) => console.error("Audio play error:", err));
        }
        toast.success("New enquiry received!", { autoClose: 3000 });
        localStorage.setItem('prevQuoteCount', currentCount);
      } else {
        localStorage.setItem('prevQuoteCount', currentCount);
      }
    }
  }, [quotes, audioEnabled]);

  // Select/Deselect all rows
  const handleSelectAll = (e) => {
    if (e.target.checked && quotes) {
      setSelected(quotes.docs.map((doc) => doc.id));
    } else {
      setSelected([]);
    }
  };

  // Toggle selection for a single row
  const handleSelectOne = (id) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((item) => item !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  // Delete a single quote
  const handleDeleteOne = async (id) => {
    try {
      await deleteDoc(doc(textdb, 'Quotes', id));
      toast.success("Deleted successfully");
    } catch (err) {
      console.error(err);
      toast.error("Error deleting entry");
    }
  };

  // Delete all selected quotes
  const handleDeleteSelected = async () => {
    try {
      for (const id of selected) {
        await deleteDoc(doc(textdb, 'Quotes', id));
      }
      toast.success("Selected entries deleted successfully");
      setSelected([]);
    } catch (err) {
      console.error(err);
      toast.error("Error deleting selected entries");
    }
  };

  // Export data as Excel using XLSX
  const handleExportExcel = () => {
    if (!quotes) return;
    const data = quotes.docs.map((doc) => {
      const d = doc.data();
      return {
        FlightTitle: d.flightTitle,
        FullName: d.fullName,
        Mobile: d.mobile,
        Email: d.email,
        Timestamp: d.timestamp
          ? new Date(d.timestamp.toDate()).toLocaleString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : '',
      };
    });
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Quotes");
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const dataBlob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(dataBlob, 'Quotes.xlsx');
  };

  if (loading) return <Load />;
  if (error) return <p>Error fetching booking data</p>;

  return (
    <div className="bookingdata-container">
      <h1 className="bookingdata-title">Quote Submissions</h1>
      {/* Render a button to enable audio notifications */}
      <EnableAudioButton onEnabled={setAudioEnabled} />
      <div className="bookingdata-actions">
        <button onClick={handleDeleteSelected} disabled={selected.length === 0}>
          Delete Selected
        </button>
        <button onClick={handleExportExcel}>Export as Excel</button>
      </div>
      <table className="bookingdata-table">
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                onChange={handleSelectAll}
                checked={
                  quotes.docs.length > 0 && selected.length === quotes.docs.length
                }
              />
            </th>
            <th>Flight Title</th>
            <th>Name</th>
            <th>Mobile</th>
            <th>Email</th>
            <th>Timestamp</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {quotes.docs.map((doc) => {
            const data = doc.data();
            return (
              <tr key={doc.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selected.includes(doc.id)}
                    onChange={() => handleSelectOne(doc.id)}
                  />
                </td>
                <td>{data.flightTitle}</td>
                <td>{data.fullName}</td>
                <td>{data.mobile}</td>
                <td>{data.email}</td>
                <td>
                  {data.timestamp &&
                    new Date(data.timestamp.toDate()).toLocaleString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                </td>
                <td>
                  <button onClick={() => handleDeleteOne(doc.id)}>Delete</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default FlighBookingData;
