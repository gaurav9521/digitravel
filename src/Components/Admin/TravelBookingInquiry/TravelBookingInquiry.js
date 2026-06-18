import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { textdb } from '../../firebase';
import "./TravelBookingInquiry.css";

const TravelBookingInquiry = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const q = query(collection(textdb, 'Bookings'), orderBy('submittedAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const bookingsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setBookings(bookingsData);
      } catch (err) {
        console.error("Error fetching bookings:", err);
        setError("Failed to load bookings");
      }
      setLoading(false);
    };
    fetchBookings();
  }, []);

  if (loading) {
    return <div>Loading bookings...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <div className="travel-booking-inquiry-container">
      <h1>Travel Booking Inquiries</h1>
      <table className="booking-table">
        <thead>
          <tr>
            <th>Package Title</th>
            <th>Full Name</th>
            <th>Mobile</th>
            <th>People</th>
            <th>Submitted At</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map(booking => (
            <tr key={booking.id}>
              <td>{booking.packageTitle}</td>
              <td>{booking.fullName}</td>
              <td>{booking.mobile}</td>
              <td>{booking.people}</td>
              <td>
                {booking.submittedAt &&
                  new Date(booking.submittedAt.seconds * 1000).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TravelBookingInquiry;
