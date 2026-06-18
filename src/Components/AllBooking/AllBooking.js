import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCollection } from 'react-firebase-hooks/firestore';
import { textdb } from '../firebase';
import { collection } from 'firebase/firestore';
import { 
  FaPlane, 
  FaHotel, 
  FaUmbrellaBeach, 
  FaUsers, 
} from 'react-icons/fa';
import './AllBooking.css';
import SkeletonLoader from './SkeletonLoader';
import HomeGroup from '../GroupTour/GroupOffer/HomeGroup';
import GroupOffer from '../GroupTour/GroupOffer/GroupOffer';
import BookAppointment from '../BookAppointment/BookAppointment';
import VisaPage from '../../AirCharter/VisaPage';

// Lazy load components for faster initial load
const TSearchBar = lazy(() => import('../Travel/TSearchBar/TSearchBar'));
const IndiaTourList = lazy(() => import('../Travel/IndiaTourList/IndiaTourList'));
const VisaTextCarousal = lazy(() => import('../Visa/VisaTextCarousal/VisaTextCarousal'));
const WhyChoseVisa = lazy(() => import('../Visa/WhyChoseVisa/WhyChoseVisa'));
const TravelInsuranceHeader = lazy(() => import('../TravelInsurance/TravelInsuranceHeader'));
const TravelInsuaranceForm = lazy(() => import('../TravelInsurance/TravelInsuaranceForm'));
const TravelInsuranceContent = lazy(() => import('../TravelInsurance/TravelInsuranceContent'));
const TravelInsuranceBenefits = lazy(() => import('../TravelInsurance/TravelInsuranceBenefits'));
const WhyTravleInsuarance = lazy(() => import('../TravelInsurance/WhyTravleInsuarance'));
const TravelOffer = lazy(() => import('../Travel/InternationalDestinations/TravelOffer'));
const VisaHeader = lazy(() => import('../Visa/VisaHeader/VisaHeader'));

const tabs = [
  { name: 'Tour Packages', path: 'tour-packages', icon: <FaUmbrellaBeach /> },
  { name: 'Group Tours', path: 'group-tours', icon: <FaUsers /> },
  { name: 'Flights', path: 'flights', icon: <FaPlane /> },
  { name: 'Hotels', path: 'hotels', icon: <FaHotel /> },
];

const AllBooking = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('tour-packages');

  // Optionally fetch Travel Packages data if needed elsewhere
  const [Travelpackage, loading, error] = useCollection(
    collection(textdb, 'Travelpackage')
  );

  // Update active tab based on the URL path (first segment)
  useEffect(() => {
    const path = location.pathname.split('/')[1] || 'tour-packages';
    setActiveTab(path);
  }, [location]);

  return (
    <div className="booking-container">
      <div className="bg-child"></div>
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

      {activeTab === 'flights' && (
        <Suspense fallback={<SkeletonLoader />}>
          <div className='main-flight-home-container'>
            <div style={{marginTop:"60px"}}>
              {/* <FlightHome /> */}
              <h1>This Feature is Coming Soon</h1>
<p>Flight booking will be available soon. Stay tuned!</p>

            </div>
            <div>
              {/* <FlightOffer /> */}
            </div>
          </div>
        </Suspense>
      )}

      {activeTab === 'tour-packages' && (
        <Suspense fallback={<SkeletonLoader />}>
          <div className='main-tour-packages-container'>
            <div className="tour-packages-container">
              <TSearchBar />
            </div>
            <IndiaTourList />
            <TravelOffer />
            <BookAppointment/>
            
          </div>
        </Suspense>
      )}
      {activeTab === 'group-tours' && (
        <Suspense fallback={<SkeletonLoader />}>
          <div className='main-tour-packages-container'>
            <div style={{marginTop:"80px"}} className="tou-packages-container">
              <HomeGroup />
            </div>
            <GroupOffer/>
          </div>
        </Suspense>
      )}

      {activeTab === 'hotels' && (
        <Suspense fallback={<SkeletonLoader />}>
          <div className='main-Hotel-home-container'>
            <div>
              {/* <HotelHome /> */}
              <div style={{marginTop:"60px"}}>
              {/* <FlightHome /> */}
              <h1>This Feature is Coming Soon</h1>
<p>Hotel booking will be available soon. Stay tuned!</p>

            </div>
            </div>
            <div>
              {/* <HotelOffer /> */}
            </div>
          </div>
        </Suspense>
      )}



      {activeTab === 'visa' && (
        <Suspense fallback={<SkeletonLoader />}>
          <div className='main-visa-container'>
            <div className="visa-container">
              <VisaHeader />
              <VisaTextCarousal />
            </div>
            <div className="visa-container">
              <WhyChoseVisa />
            </div>
          </div>
        </Suspense>
      )}
     {activeTab === 'air-charter' && (
        <Suspense fallback={<SkeletonLoader />}>
          <div className='main-visa-container'>
            <div className="visa-container">
              <VisaPage/>
            </div>
            
          </div>
        </Suspense>
      )}

      {activeTab === 'travel-insurance' && (
        <Suspense fallback={<SkeletonLoader />}>
          <div className='main-visa-container'>
            <div className="visa-container">
              <TravelInsuranceHeader />
            </div>
            <div className="visa-container">
              <TravelInsuaranceForm />
            </div>
            <div className="visa-container">
              <TravelInsuranceContent />
            </div>
            <div className="visa-container">
              <TravelInsuranceBenefits />
            </div>
            <div className="visa-container">
              <WhyTravleInsuarance />
            </div>
            
          </div>
        </Suspense>
      )}
    </div>
  );
};

export default AllBooking;
