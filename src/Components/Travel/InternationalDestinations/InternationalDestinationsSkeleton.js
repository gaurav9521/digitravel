// InternationalDestinationsSkeleton.js
import React from 'react';
import SkeletonCard from '.././SkeletonCard';
import './InternationalDestinations.css';

const InternationalDestinationsSkeleton = () => {
  // Create an array of fixed size (e.g., 5) for the skeleton items
  const skeletonItems = Array.from({ length: 5 });

  return (
    <div className="international-container">
      <h2 className="international-heading">International Destinations</h2>
      <p className="international-subheading">
        Book now to claim your rate—zero pressure!
      </p>
      <div className="carousel-wrapper">
        <div className="int-carousel-controls">
          <button className="int-carousel-button left">&lt;</button>
          <button className="int-carousel-button right">&gt;</button>
        </div>
        <div className="international-list">
          {skeletonItems.map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default InternationalDestinationsSkeleton;
