import React from 'react';
import './TSearchBar.css'; // Import the existing styles to maintain layout consistency

const SkeletonLoader = () => {
  return (
    <div className="tsearchbar__container skeleton-container">
      <div className="tsearchbar__row">
        <div className="tsearchbar__item">
          <div className="skeleton-label skeleton"></div>
          <div className="skeleton-input skeleton"></div>
        </div>
        <div className="tsearchbar__item">
          <div className="skeleton-label skeleton"></div>
          <div className="skeleton-input skeleton"></div>
        </div>
      </div>
      <div className="tsearchbar__row">
        <div className="tsearchbar__item">
          <div className="skeleton-label skeleton"></div>
          <div className="skeleton-input skeleton"></div>
        </div>
        <div className="tsearchbar__item">
          <div className="skeleton-label skeleton"></div>
          <div className="skeleton-input skeleton"></div>
        </div>
        <div className="tsearchbar__item">
          <div className="skeleton-label skeleton"></div>
          <div className="skeleton-input skeleton"></div>
        </div>
      </div>
      <div className="tsearchbar__button-container">
        <div className="skeleton-button skeleton"></div>
      </div>
    </div>
  );
};

export default SkeletonLoader;