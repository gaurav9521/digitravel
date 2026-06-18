
import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import Navbar from './Components/Navbar/Navbar';
import ForgotPassword from './Components/User/ForgotPassword';
import Login from './Components/User/Login';
import Register from './Components/User/Register';
import ResetPassword from './Components/User/ResetPassword';
import VerifyEmail from './Components/User/VerifyEmail';
import HandleAuthAction from './Components/User/HandleAuthAction';

import { PackegeDetails } from './Components/Travel/PackegeDetails';
import { DisplayPackege } from './Components/Travel/DisplayPackege';
import { UploadPackages } from './Components/Travel/UploadPackages';
import FlightBookingUI from './Components/Home/BookingUI.js';
import AllBooking from './Components/AllBooking/AllBooking';
import { TravelCategory } from './Components/Travel/TravelCategory/TravelCategory';
import { CategoryPackages } from './Components/Travel/CategoryPackages/CategoryPackages';
import SearchResult from './Components/Travel/SearchResult/SearchResult';
import Dashboard from './Components/Admin/Dashboard/Dashboard';
import { HotelRoomDisplay } from './Components/Hotel/HotelRoom/HotelRoomDisplay';
import { HotelRoomDetail } from './Components/Hotel/HotelRoom/HotelRoomDetail';
import HotelRoomUpload from './Components/Hotel/HotelRoom/HotelRoomUpload';

import HotelBookingPage from './Components/Hotel/Booking/HotelBookingPage.js';
import HotelBookingDashboard from './Components/Hotel/Booking/HotelBookingDashboard.js';
import UploadFlight from './Components/Flight/UploadFlight.js';
import FlightDetails from './Components/Flight/FlightDetails.js.js';
import DisplayFlight from './Components/Flight/DisplayFlight.js';
import FlighBookingData from './Components/Flight/FlighBookingData.js';
import VisaInquiryData from './Components/Visa/VisaInquiryData/VisaInquiryData.js';
import Footer from './Components/Footer/Footer.js';
import TravelBookingInquiry from './Components/Admin/TravelBookingInquiry/TravelBookingInquiry.js';
import TravelInsuranceInquiry from './Components/Admin/InsuranceInquiry/TravelInsuranceInquiry.js';
import ForexInquiryData from './Components/Admin/ForexInquiryData/ForexInquiryData.js';
import PrivateRoute from './Components/User/PrivateRoute.js';
import Unauthorized from './Components/Unauthorized/Unauthorized.js';
import About from './About/About';
import AllCruisePackages from './Components/Travel/Cruise/AllCruisePackages.js';
import ScrollManager from './Components/ScrollManager/ScrollManager.js';
import PopupContact from './Components/BookAppointment/PopupContact.js';
import AppointmentEnquiries from './Components/BookAppointment/AppointmentEnquiries.js';
import WhatsAppButton from './Components/WhatsAppButton/WhatsAppButton.js';
import BookAppointment from './Components/BookAppointment/BookAppointment.jsx';
import VisaPage from './AirCharter/VisaPage.jsx';
import AdminFormDataPage from './AirCharter/AdminFormDataPage.js';
import Vendor from './Components/Vendor/Vendor.js';
import VendorData from './Components/Vendor/VendorData.js';



function App() {
  return (
    <div className="App">
      <Navbar />
      <ScrollManager/>
      <PopupContact/>
      <Routes>
        {/* <Route path="/" element={<Navigate to="/login" replace />} /> */}
        <Route path="/login" element={<Login />} />
        <Route path="/about" element={<About />} />

        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
    
        <Route path="/travel-package/:travelpackageId" element={<PackegeDetails />} />
        <Route path="/travel-package" element={<DisplayPackege />} />
        <Route path="/" element={<AllBooking />} />
        <Route path="/:tab" element={<AllBooking />} />
        <Route path="/searchresult" element={<SearchResult />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/all-cruise-packages" element={<AllCruisePackages />} />

        

      
        <Route
          path="/categoryPackages/:category/:subCategory"
          element={<CategoryPackages />}
        />

        {/* Hotels room */}

        <Route path="hotel-rooms" element={<HotelRoomDisplay />} />
        <Route path="/room/:roomId" element={<HotelRoomDetail />} />
       
        <Route path="/booking/:roomId" element={<HotelBookingPage />} />

        


        {/* Flight */}

        
        <Route path="/flight/:flightId" element={<FlightDetails />} />
        <Route path="/flights-packages" element={<DisplayFlight />} />
        <Route path="/inquiry" element={<BookAppointment/>} />
        <Route path="/air-charter" element={<VisaPage/>} />
        <Route path="/dashboard" element={<Dashboard/>} />
        <Route path="/upload-packages" element={<UploadPackages/>} />
        <Route path="/contact-us-data" element={< AppointmentEnquiries/>} />
        <Route path="/vendor" element={< Vendor/>} />
        <Route path="/vendordata" element={< VendorData/>} />

        

       


        {/* <Route path="/dashboard" element={<PrivateRoute><Dashboard/></PrivateRoute>} /> */}
        {/* <Route path="/upload-packages" element={<PrivateRoute><UploadPackages /></PrivateRoute>} /> */}
        <Route path="/travel-category-upload" element={<PrivateRoute><TravelCategory /></PrivateRoute>} />
        <Route path="/travel-booking-inq" element={<PrivateRoute><TravelBookingInquiry /></PrivateRoute>} />
        <Route path="/hotel-Upload" element={<PrivateRoute><HotelRoomUpload /></PrivateRoute>} />
        <Route path="/hotel-booking-data" element={<PrivateRoute><HotelBookingDashboard /></PrivateRoute>} />
        <Route path="/Flight-Upload" element={<PrivateRoute><UploadFlight /></PrivateRoute>} />
        <Route path="/flight-booking" element={<PrivateRoute><FlighBookingData /></PrivateRoute>} />
        <Route path="/visa-inquiry-data" element={<PrivateRoute><VisaInquiryData /></PrivateRoute>} />
        <Route path="/insurance-inquiry-data" element={<PrivateRoute><TravelInsuranceInquiry /></PrivateRoute>} />
        <Route path="/forex-inquiry-data" element={<PrivateRoute><ForexInquiryData /></PrivateRoute>} />
        <Route path="/air-charter-data" element={<PrivateRoute>< AdminFormDataPage/></PrivateRoute>} />      
          {/* <Route path="/contact-us-data" element={<PrivateRoute>< AppointmentEnquiries/></PrivateRoute>} /> */}


        


      </Routes>
      <WhatsAppButton
        phoneNumber="+919690123472" 
        message="Hello, I would like to know more about your services." 
      />
<Footer/>
    </div>
  );
}

export default App;
