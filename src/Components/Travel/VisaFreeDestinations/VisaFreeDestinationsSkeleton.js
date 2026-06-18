// VisaFreeDestinationsSkeleton.js
import React from 'react';
import SkeletonCard from '.././SkeletonCard';
import './VisaFreeDestinations.css';

const VisaFreeDestinationsSkeleton = () => {
  const skeletonItems = Array.from({ length: 5 });

  return (
    <div className="visa-free-container">
      <h2 className="visa-free-heading">Visa-free Destination</h2>
      <p className="visa-free-subheading">
        Book now to claim your rate—zero pressure!
      </p>

      <div className="carousel-wrapper">
        <div className="visa-carousel-controls">
          <button className="visa-carousel-button left">&lt;</button>
          <button className="visa-carousel-button right">&gt;</button>
        </div>
        <div className="visa-free-list">
          {skeletonItems.map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default VisaFreeDestinationsSkeleton;
