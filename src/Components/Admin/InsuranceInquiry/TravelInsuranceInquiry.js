import React, { useEffect, useState } from "react";
import { textdb } from "../../firebase"; // Ensure Firebase is configured
import { collection, getDocs } from "firebase/firestore";
import "./TravelInsuranceInquiry.css"; // External CSS

const TravelInsuranceInquiry = () => {
  const [inquiries, setInquiries] = useState([]);

  useEffect(() => {
    const fetchInquiries = async () => {
      const querySnapshot = await getDocs(collection(textdb, "travelInsuranceInquiries"));
      setInquiries(querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    };

    fetchInquiries();
  }, []);

  return (
    <div className="travel-inquiry-container">
      <h2 className="travel-inquiry-title">Travel Insurance Inquiries</h2>
      <ul className="travel-inquiry-list">
        {inquiries.length > 0 ? (
          inquiries.map((inquiry) => (
            <li key={inquiry.id} className="travel-inquiry-item">
              <strong>Name:</strong> {inquiry.fullName} <br />
              <strong>Email:</strong> {inquiry.email} <br />
              <strong>Mobile:</strong> {inquiry.mobile}
            </li>
          ))
        ) : (
          <p className="travel-inquiry-no-data">No inquiries found.</p>
        )}
      </ul>
    </div>
  );
};

export default TravelInsuranceInquiry;
