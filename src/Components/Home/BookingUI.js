import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCollection } from 'react-firebase-hooks/firestore';
import { textdb } from '../firebase';
import { collection } from 'firebase/firestore';
import { 
  FaPlane, 
  FaHotel, 
  FaUmbrellaBeach, 
  FaUserShield, 
  FaUsers, 
  FaSearch 
} from 'react-icons/fa';
import { CiCalendarDate } from 'react-icons/ci';
import { FaArrowRight } from 'react-icons/fa';
import Load from '../Load/Load';
import './BookingUI.css';

const tabs = [
  { name: 'Flights', path: 'flights', icon: <FaPlane /> },
  { name: 'Hotels', path: 'hotels', icon: <FaHotel /> },
  { name: 'Tour Packages', path: 'tour-packages', icon: <FaUmbrellaBeach /> },
  { name: 'Travel Insurance', path: 'travel-insurance', icon: <FaUserShield /> },
 
  { name: 'Group Tours', path: 'group-tours', icon: <FaUsers /> },
 
];

const BookingUI= () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('flights'); // default tab
  const [tripType, setTripType] = useState('oneWay');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch Travel Packages from Firestore
  const [Travelpackage, loading, error] = useCollection(
    collection(textdb, 'Travelpackage')
  );

  // Update active tab based on the URL path (first segment)
  useEffect(() => {
    const path = location.pathname.split('/')[1] || 'flights';
    setActiveTab(path);
  }, [location]);

  return (
    <div className="booking-container">
      <nav className="booking-nav">
        {tabs.map(tab => (
          <Link 
            key={tab.name}
            to={`/${tab.path}`}
            className={`nav-item ${activeTab === tab.path ? 'active' : ''}`}
          >
            {tab.icon} <span>{tab.name}</span>
          </Link>
        ))}
      </nav>

      {/* Flights Booking Form */}
      {activeTab === 'flights' && (
        <div className="booking-form">
          <div className="trip-options">
            <label>
              <input 
                type="radio" 
                name="trip" 
                checked={tripType === 'oneWay'} 
                onChange={() => setTripType('oneWay')} 
              />{' '}
              One Way
            </label>
            <label>
              <input 
                type="radio" 
                name="trip" 
                checked={tripType === 'roundTrip'} 
                onChange={() => setTripType('roundTrip')} 
              />{' '}
              Round Trip
            </label>
          </div>
          <div className="input-group">
            <input type="text" placeholder="From (e.g., Delhi)" />
            <input type="text" placeholder="To (e.g., Mumbai)" />
          </div>
          <div className="input-group">
            <input type="date" />
            {tripType === 'roundTrip' && <input type="date" />}
          </div>
          <div className="input-group">
            <select>
              <option>1 Traveller, Economy</option>
              <option>2 Travellers, Business</option>
            </select>
          </div>
          <button className="search-btn">SEARCH</button>
        </div>
      )}

      {/* Tour Packages */}
      {activeTab === 'tour-packages' && (
        <div className="tour-packages-container">
          <div className="search-bar">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search Tour Packages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {loading && <Load />}
          {error && <p>Error fetching Travel Packages</p>}
          {Travelpackage && (
            <div className="package-list">
              {Travelpackage.docs
                .filter(doc =>
                  doc.data().title
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase())
                )
                .map(doc => {
                  const data = doc.data();
                  return (
                    <Link 
                      key={doc.id} 
                      to={`/travelpackage/${data.slug}`} 
                      className="package-card"
                    >
                      <img 
                        src={data.imageUrl} 
                        alt={data.title} 
                        className="package-image" 
                      />
                      <div className="package-details">
                        <h3>{data.title}</h3>
                        <p className="package-date">
                          <CiCalendarDate />{' '}
                          {new Date(
                            data.timestamp.toDate()
                          ).toLocaleDateString()}
                        </p>
                        <p className="package-description">{data.p1}</p>
                        <FaArrowRight className="arrow-icon" />
                      </div>
                    </Link>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* Placeholder for Unimplemented Tabs */}
      {activeTab !== 'flights' && activeTab !== 'tour-packages' && (
        <div className="placeholder">
          <h2>{tabs.find(tab => tab.path === activeTab)?.name}</h2>
          <p>This feature is coming soon!</p>
        </div>
      )}
    </div>
  );
};

export default BookingUI;
