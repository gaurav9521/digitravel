import React from 'react';
import './SkeletonLoader.css';

const SkeletonLoader = () => {
  return (
    <div className="skeleton-container">
      <div className="skeleton-header"></div>
      <div className="skeleton-content"></div>
      <div className="skeleton-footer"></div>
    </div>
  );
};

export default SkeletonLoader;
