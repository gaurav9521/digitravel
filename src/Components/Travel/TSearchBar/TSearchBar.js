// TSearchBar.js
import React, { useState } from 'react';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection } from 'firebase/firestore';
import { textdb } from '../../firebase'; // Adjust path as needed
import { useNavigate } from 'react-router-dom';
import './TSearchBar.css'; // Adjust path as needed
import SkeletonLoader from './SkeletonLoader'; // Adjust path as needed

const TSearchBar = () => {
  const [travelCategorySnapshot, loadingCategory, errorCategory] = useCollection(
    collection(textdb, 'TravelCategory') // Ensure 'TravelCategory' is correct
  );

  // State variables
  const [departureLocation, setDepartureLocation] = useState('');
  const [arrivalLocation, setArrivalLocation] = useState('');
  const [departureDate, setDepartureDate] = useState(null);
  // --- UPDATED STATE: Changed 'tripType' to 'flightOption' ---
  const [flightOption, setFlightOption] = useState('With Flight'); // Default value
  const [travelClass, setTravelClass] = useState('Economy');

  const navigate = useNavigate();

  // --- Prepare City and Category Lists with Sorting ---
  let cityNames = [];
  let categoryNames = [];

  if (travelCategorySnapshot && !travelCategorySnapshot.empty) {
    const categoryDocs = travelCategorySnapshot.docs.map((doc) => doc.data());

    // Get unique city names, filter out falsy values, and sort alphabetically
    cityNames = [...new Set(categoryDocs
      .filter((data) => data?.type === 'city' && data?.name)
      .map((data) => data.name.trim())
      .filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));

    // Get unique destination category names, filter out falsy values, and sort alphabetically
    categoryNames = [...new Set(categoryDocs
      .filter((data) => data?.type !== 'city' && data?.name)
      .map((data) => data.name.trim())
      .filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));
  }
  // --- End Sorting Logic ---

  const handleSearch = () => {
    // Optional validation
    // if (!arrivalLocation) {
    //   alert("Please select a destination.");
    //   return;
    // }
    // if (!departureDate) {
    //   alert("Please select a departure date.");
    //   return;
    // }

    const dateValue = departureDate ? departureDate.toISOString().split('T')[0] : '';
    // --- UPDATED QUERY STRING: Changed 'tripType' param to 'flightOption' ---
    const queryString = `?departureLocation=${encodeURIComponent(departureLocation)}&arrivalLocation=${encodeURIComponent(arrivalLocation)}&departureDate=${encodeURIComponent(dateValue)}&flightOption=${encodeURIComponent(flightOption)}&travelClass=${encodeURIComponent(travelClass)}`;

    console.log("Navigating with query:", queryString); // Debug log
    navigate("/searchresult" + queryString);
  };

  // --- Render Logic ---

  if (loadingCategory) {
    return <SkeletonLoader />; // Show skeleton while loading
  }

  if (errorCategory) {
    console.error("Error loading categories:", errorCategory); // Log error
    return <div className="error-message">Error loading destination options. Please try again later.</div>; // User-friendly error
  }

  return (
    <div className="tsearchbar__container">
      <div className="tsearchbar__row">
        {/* Departure Location */}
        <div className="tsearchbar__item">
          <label htmlFor="departureLocation">Departure Location</label>
          <div className="tsearchbar__select-container">
            <select
              id="departureLocation"
              value={departureLocation}
              onChange={(e) => setDepartureLocation(e.target.value)}
              className="tsearchbar__select"
              aria-label="Select departure city"
            >
              <option value="">Select City</option>
              {cityNames.map((city, idx) => (
                <option key={idx} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Arrival Location (Destination) */}
        <div className="tsearchbar__item">
          <label htmlFor="arrivalLocation">Destination</label>
          <div className="tsearchbar__select-container">
            <select
              id="arrivalLocation"
              value={arrivalLocation}
              onChange={(e) => setArrivalLocation(e.target.value)}
              className="tsearchbar__select"
              aria-label="Select destination"
              required // Indicate it's required
            >
              <option value="">Select Destination</option>
              {categoryNames.map((cat, idx) => (
                <option key={idx} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="tsearchbar__row">
        {/* Departure Date */}
        <div className="tsearchbar__item">
          <label htmlFor="departureDate">Departure Date</label>
          <ReactDatePicker
            id="departureDate"
            selected={departureDate}
            onChange={(date) => setDepartureDate(date)}
            placeholderText="Select Date" // Changed placeholder
            dateFormat="yyyy-MM-dd" // Consistent format
            className="tsearchbar__datepicker tsearchbar__input" // Use input class for styling consistency
            minDate={new Date()} // Prevent selecting past dates
            aria-label="Select departure date"
            required // Indicate it's required
            autoComplete="off" // Prevent browser autocomplete
          />
        </div>

        {/* --- UPDATED: Flight Option Select --- */}
        <div className="tsearchbar__item">
          <label htmlFor="flightOption">Flight Option</label>
          <div className="tsearchbar__select-container">
            <select
              id="flightOption"
              value={flightOption}
              onChange={(e) => setFlightOption(e.target.value)}
              className="tsearchbar__select"
              aria-label="Select flight option"
            >
              {/* --- UPDATED OPTIONS --- */}
              <option value="With Flight">With Flight</option>
              <option value="Without Flight">Without Flight</option>
            </select>
          </div>
        </div>
        {/* --- END UPDATED: Flight Option Select --- */}

        {/* Travel Class */}
        <div className="tsearchbar__item">
          <label htmlFor="travelClass">Class of Travel</label>
          <div className="tsearchbar__select-container">
            <select
              id="travelClass"
              value={travelClass}
              onChange={(e) => setTravelClass(e.target.value)}
              className="tsearchbar__select"
              aria-label="Select travel class"
            >
              <option value="Economy">Economy</option>
              <option value="Business">Business</option>
              {/* Add other classes if applicable */}
            </select>
          </div>
        </div>
      </div>


       <div className="tsearchbar__button-container">
        <button className="tsearchbar-button" onClick={handleSearch}>
          SEARCH
        </button>
      </div>
    </div>
  );
};

export default TSearchBar;