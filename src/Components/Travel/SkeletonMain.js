import React from 'react';
import './SkeletonMain.css';

export const SkeletonMain = () => (
  <div className="skeleton-unique skeleton-main-unique">
    <div className="skeleton-title-large-unique" />
    <div className="skeleton-paragraph-unique">
      <div className="skeleton-line-unique" />
      <div className="skeleton-line-unique" />
      <div className="skeleton-line-unique" />
    </div>
  </div>
);

export const SkeletonBookingModal = () => (
  <div className="skeleton-unique skeleton-modal-unique">
    <div className="skeleton-header-unique" />
    <div className="skeleton-line-unique" />
    <div className="skeleton-line-unique" />
    <div className="skeleton-line-unique" />
    <div className="skeleton-button-unique" />
  </div>
);

export const SkeletonSlider = () => (
  <div className="skeleton-unique skeleton-slider-unique">
    <div className="skeleton-image-unique" />
  </div>
);

export const SkeletonSidebar = () => (
  <div className="skeleton-unique skeleton-sidebar-unique">
    <div className="skeleton-title-unique" />
    <div className="skeleton-item-unique" />
    <div className="skeleton-item-unique" />
    <div className="skeleton-item-unique" />
  </div>
);
