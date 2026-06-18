import React, { useState } from 'react';
import './FlightSearch.css';

const FlightSearch = () => {
  const [tripType, setTripType] = useState('oneWay');
  const [specialFare, setSpecialFare] = useState('regular');

  const handleTripTypeChange = (type) => {
    setTripType(type);
  };

  const handleSpecialFareChange = (fare) => {
    setSpecialFare(fare);
  };

  return (
    <div className="flight-search-container">
      <div className="flight-header">
        Book International and Domestic Flights
      </div>
      <div className="flight-options">
        <div className="trip-type">
          <label>
            <input
              type="radio"
              name="trip"
              checked={tripType === 'oneWay'}
              onChange={() => handleTripTypeChange('oneWay')}
            />
            One Way
          </label>
          <label>
            <input
              type="radio"
              name="trip"
              checked={tripType === 'roundTrip'}
              onChange={() => handleTripTypeChange('roundTrip')}
            />
            Round Trip
          </label>
          <label>
            <input
              type="radio"
              name="trip"
              checked={tripType === 'multiCity'}
              onChange={() => handleTripTypeChange('multiCity')}
            />
            Multi City
          </label>
        </div>

        <div className="flight-details">
          <div className="from-to">
            <div className="location">
              <label>From</label>
              <input type="text" value="Delhi, DEL, Delhi Airport India" readOnly />
            </div>
            <span className="arrow">→</span>
            <div className="location">
              <label>To</label>
              <input type="text" value="Mumbai, BOM, Chhatrapati Shivaji International..." readOnly />
            </div>
          </div>

          <div className="date-travelers">
            <div className="date">
              <label>Departure</label>
              <input type="text" value="21 Feb 25, Friday" readOnly />
            </div>
            <div className="travelers">
              <label>Travellers & Class</label>
              <input type="text" value="1 Traveller, Economy/Premium Economy" readOnly />
            </div>
          </div>
        </div>

        <div className="special-fare">
          <label>Select a special fare</label>
          <div className="fare-options">
            <label>
              <input
                type="radio"
                name="fare"
                checked={specialFare === 'regular'}
                onChange={() => handleSpecialFareChange('regular')}
              />
              Regular
              <span className="fare-info">EXTRA SAVINGS</span>
            </label>
            <label>
              <input
                type="radio"
                name="fare"
                checked={specialFare === 'student'}
                onChange={() => handleSpecialFareChange('student')}
              />
              Student
              <span className="fare-info">Extra discounts/baggage</span>
            </label>
            <label>
              <input
                type="radio"
                name="fare"
                checked={specialFare === 'senior'}
                onChange={() => handleSpecialFareChange('senior')}
              />
              Senior Citizen
              <span className="fare-info">Up to ₹600 off</span>
            </label>
            <label>
              <input
                type="radio"
                name="fare"
                checked={specialFare === 'armed'}
                onChange={() => handleSpecialFareChange('armed')}
              />
              Armed Forces
              <span className="fare-info">Up to ₹600 off</span>
            </label>
            <label>
              <input
                type="radio"
                name="fare"
                checked={specialFare === 'doctor'}
                onChange={() => handleSpecialFareChange('doctor')}
              />
              Doctor and Nurses
              <span className="fare-info">Up to ₹600 off</span>
            </label>
          </div>
        </div>

        <button className="search-button">SEARCH</button>
      </div>
    </div>
  );
};

export default FlightSearch;