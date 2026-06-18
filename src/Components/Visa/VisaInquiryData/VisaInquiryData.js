import React, { useState, useEffect } from 'react';
import { textdb } from '../../firebase';
import { collection, getDocs } from "firebase/firestore";

const VisaInquiryData = () => {
  const [inquiries, setInquiries] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const inquirySnapshot = await getDocs(collection(textdb, "visaInquiries"));
        const inquiriesList = inquirySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setInquiries(inquiriesList);
      } catch (error) {
        console.error("Error fetching inquiries: ", error);
      }
    };

    fetchData();
  }, []);

  return (
    <div style={{ maxWidth: "800px", margin: "20px auto", padding: "20px" }}>
      <h2>Visa Inquiries</h2>
      {inquiries.length === 0 ? (
        <p>No inquiries found.</p>
      ) : (
        inquiries.map((inq) => (
          <div key={inq.id} style={{ borderBottom: "1px solid #ccc", padding: "10px 0" }}>
            <p><strong>Full Name:</strong> {inq.fullName}</p>
            <p><strong>Mobile Number:</strong> {inq.mobileNumber}</p>
            <p><strong>Email:</strong> {inq.email}</p>
            <p><strong>Visa Country:</strong> {inq.visaCountry}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default VisaInquiryData;
