import React, { useEffect, useState } from 'react';
import { textdb } from '../../firebase';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import * as XLSX from 'xlsx';
import './VendorData.css'; // Reuse existing CSS or create a new one

const VendorData = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(textdb, 'vendors'));
      const data = querySnapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
      setVendors(data);
    } catch (error) {
      console.error("Error fetching vendors", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleDownloadExcel = () => {
    const exportData = vendors.map(vendor => ({
      Name: vendor.name,
      Location: vendor.location,
      State: vendor.state,
      Mobile: vendor.mobile,
      Email: vendor.email,
      Service: vendor.service,
      GSTIN: vendor.gstin,
      PAN: vendor.pan || 'Not uploaded',
      Aadhar: vendor.aadhar || 'Not uploaded',
      SubmittedAt: vendor.createdAt
        ? new Date(vendor.createdAt.seconds * 1000).toLocaleString()
        : 'N/A',
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Vendors");
    XLSX.writeFile(workbook, "vendors.xlsx");
  };

  const handleDeleteAll = async () => {
    if (window.confirm("Are you sure you want to delete all vendors?")) {
      try {
        for (const vendor of vendors) {
          await deleteDoc(doc(textdb, 'vendors', vendor.id));
        }
        setVendors([]);
        alert("All vendors have been deleted.");
      } catch (error) {
        console.error("Error deleting vendors", error);
        alert("Error deleting vendors. Please try again.");
      }
    }
  };

  return (
    <div className="appointment-enquiries-container">
      <h2>Vendor Data</h2>
      <div className="action-buttons">
        <button onClick={handleDownloadExcel}>Download as Excel</button>
        <button onClick={handleDeleteAll}>Delete All</button>
      </div>
      {loading ? (
        <p>Loading vendor data...</p>
      ) : (
        <table className="appointment-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Location</th>
              <th>State</th>
              <th>Mobile</th>
              <th>Email</th>
              <th>Service</th>
              <th>GSTIN</th>
              <th>PAN</th>
              <th>Aadhar</th>
              <th>Submitted At</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map(vendor => (
              <tr key={vendor.id}>
                <td>{vendor.name}</td>
                <td>{vendor.location}</td>
                <td>{vendor.state}</td>
                <td>{vendor.mobile}</td>
                <td>{vendor.email}</td>
                <td>{vendor.service}</td>
                <td>{vendor.gstin}</td>
                <td>{vendor.pan || 'N/A'}</td>
                <td>{vendor.aadhar || 'N/A'}</td>
                <td>
                  {vendor.createdAt
                    ? new Date(vendor.createdAt.seconds * 1000).toLocaleString()
                    : "N/A"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default VendorData;
