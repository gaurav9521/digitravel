import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaFileUpload, 
  FaListAlt, 
  FaPlane, 
  FaClipboard, 
  FaTicketAlt, 
  FaHotel, 
  FaClipboardList,
  FaShieldAlt,
  FaExchangeAlt,
  FaHelicopter
} from 'react-icons/fa';
import './Dashboard.css';
import { RiContactsBook3Line } from "react-icons/ri";
const Dashboard = () => {
  return (
    <div className="dashboard-container">
      <h2 className="dashboard-heading">Dashboard</h2>
      <div className="dashboard-grid">
        <Link to="/upload-packages" className="dashboard-card">
          <div className="dashboard-icon">
            <FaFileUpload size={48} />
          </div>
          <div className="dashboard-label">Upload Packages</div>
        </Link>
        <Link to="/travel-category-upload" className="dashboard-card">
          <div className="dashboard-icon">
            <FaListAlt size={48} />
          </div>
          <div className="dashboard-label">Travel Category Upload</div>
        </Link>
        <Link to="/Flight-Upload" className="dashboard-card">
          <div className="dashboard-icon">
            <FaPlane size={48} />
          </div>
          <div className="dashboard-label">Flight Upload</div>
        </Link>
        <Link to="/visa-inquiry-data" className="dashboard-card">
          <div className="dashboard-icon">
            <FaClipboard size={48} />
          </div>
          <div className="dashboard-label">Visa Inquiry Data</div>
        </Link>
        <Link to="/flight-booking" className="dashboard-card">
          <div className="dashboard-icon">
            <FaTicketAlt size={48} />
          </div>
          <div className="dashboard-label">Flight Booking Data</div>
        </Link>
        <Link to="/hotel-Upload" className="dashboard-card">
          <div className="dashboard-icon">
            <FaHotel size={48} />
          </div>
          <div className="dashboard-label">Hotel Upload</div>
        </Link>
        <Link to="/hotel-booking-data" className="dashboard-card">
          <div className="dashboard-icon">
            <FaHotel size={48} />
          </div>
          <div className="dashboard-label">Hotel Booking Data</div>
        </Link>
        <Link to="/travel-booking-inq" className="dashboard-card">
          <div className="dashboard-icon">
            <FaClipboardList size={48} />
          </div>
          <div className="dashboard-label">Travel Booking Inquiry</div>
        </Link>
        {/* New Dashboard Cards */}
        <Link to="/insurance-inquiry-data" className="dashboard-card">
          <div className="dashboard-icon">
            <FaShieldAlt size={48} />
          </div>
          <div className="dashboard-label">Insurance Inquiry Data</div>
        </Link>
        <Link to="/forex-inquiry-data" className="dashboard-card">
          <div className="dashboard-icon">
            <FaExchangeAlt size={48} />
          </div>
          <div className="dashboard-label">Forex Inquiry Data</div>
        </Link>
        <Link to="/contact-us-data" className="dashboard-card">
          <div className="dashboard-icon">
            <RiContactsBook3Line  size={48} />
          </div>
          <div className="dashboard-label">Contact-Us-Data</div>
        </Link>
        <Link to="/air-charter-data" className="dashboard-card">
          <div className="dashboard-icon">
            <FaHelicopter  size={48} />
          </div>
          <div className="dashboard-label">Air Charter Data</div>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
