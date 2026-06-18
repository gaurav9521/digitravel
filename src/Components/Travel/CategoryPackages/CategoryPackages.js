import React, { useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where } from 'firebase/firestore';
import { textdb } from '../../firebase';
// Import icons similar to SearchResult
import { FaArrowRight, FaCheckCircle } from "react-icons/fa";
import Load from '../../Load/Load'; // Assuming you have a Load component
import './CategoryPackages.css'; // We will update this CSS file

// --- Utility Functions (copied/adapted from SearchResult) ---
const generateSlug = (text = '') => // Add default value for safety
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const truncateText = (text = '', maxLength) => { // Add default value
    if (!text) return '';
    const words = text.split(' ');
    return words.length > maxLength ? words.slice(0, maxLength).join(' ') + '...' : text;
};

// Helper to format currency (example: Indian Rupees)
const formatCurrency = (value) => {
  const number = Number(value);
  if (isNaN(number)) return 'N/A'; // Or some placeholder
  return number.toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0, // Optional: remove decimals
      maximumFractionDigits: 0, // Optional: remove decimals
  });
};
// --- End Utility Functions ---


export const CategoryPackages = () => {
  const { category, subCategory } = useParams();

  // Fetch all travel packages (we will filter client-side)
  const [travelpackages, tpLoading, tpError] = useCollection(
    collection(textdb, 'Travelpackage')
  );

  // Fetch the specific category document to get hero image and potentially name/description
  const [heroCategorySnapshot, heroCategoryLoading, heroCategoryError] = useCollection(
    query(
      collection(textdb, 'TravelCategory'),
      where('type', '==', category), // Match the main category type
      where('name', '==', subCategory) // Match the specific sub-category name
    )
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Extract hero data once loaded
  const heroData = useMemo(() => {
      if (!heroCategoryLoading && heroCategorySnapshot && heroCategorySnapshot.docs.length > 0) {
          return heroCategorySnapshot.docs[0].data();
      }
      return null; // Return null if no data or still loading
  }, [heroCategorySnapshot, heroCategoryLoading]);


  // Filter packages client-side based on category and subCategory from URL params
  const filteredPackages = useMemo(() => {
      if (tpLoading || !travelpackages) return []; // Return empty if loading or no data
      return travelpackages.docs.filter((doc) => {
          const data = doc.data();
          // Check if both category and subCategory match the route parameters
          // Use lowercase comparison for robustness
          return data &&
                 data.category?.toLowerCase() === category?.toLowerCase() &&
                 data.subCategory?.toLowerCase() === subCategory?.toLowerCase();
      });
  }, [travelpackages, tpLoading, category, subCategory]);


  if (tpLoading || heroCategoryLoading) return <Load />; // Show loader while either query is running
  if (tpError) return <p>Error loading packages: {tpError.message}</p>;
  if (heroCategoryError) return <p>Error loading category details: {heroCategoryError.message}</p>;


  return (
    <div className="category-packages-page-container">
      {/* Hero Section - Similar to SearchResult */}
      {heroData && heroData.heroImageUrl && (
          <div className="category-packages-hero">
              <img
                  src={heroData.heroImageUrl}
                  alt={heroData.name || subCategory || 'Explore Destinations'}
                  className="category-packages-hero-image"
                  onError={(e) => { e.target.style.display = 'none'; }} // Hide if image fails
              />
              {/* Keep overlay only if image loads */}
              {heroData.heroImageUrl && (
                <div className="category-packages-hero-overlay">
                    <h1 className="category-packages-hero-title">
                        {/* Use fetched name or fallback to subCategory from URL */}
                        {heroData.name || subCategory || 'Discover Packages'}
                    </h1>
                    <p className="category-packages-hero-subtitle">
                        {/* Use fetched description or generate one */}
                        {heroData.description || `Explore our curated ${subCategory || 'travel'} packages`}
                    </p>
                </div>
              )}
          </div>
      )}
      {!heroData?.heroImageUrl && (
        // Basic fallback header if no hero image
        <div className="category-packages-basic-header">
             <h1>{subCategory} Packages</h1>
        </div>
      )}


      {/* Main Content Area */}
      <div className="category-packages-content-area">
          <div className="category-packages-main">
              <div className="category-packages-header">
                <h2 className="category-packages-heading">Available Packages</h2>
                <p className="category-packages-count">Showing {filteredPackages.length} result{filteredPackages.length !== 1 ? 's' : ''}</p>
              </div>

              {filteredPackages.length > 0 ? (
                  <div className="category-packages__list">
                      {filteredPackages.map((doc) => {
                          const data = doc.data() || {}; // Default to empty object
                          const slug = data.slug || generateSlug(data.title);
                          const price = parseFloat(data.price);
                          const offerPrice = parseFloat(data.offerPrice);
                          const displayPrice = !isNaN(offerPrice) ? offerPrice : (!isNaN(price) ? price : null);
                          const originalPrice = !isNaN(offerPrice) && !isNaN(price) && offerPrice < price ? price : null;

                           // Combine duration/type/class details if available
                           const details = [
                               data.travelDuration,
                               data.tripType,
                               data.travelClass
                           ].filter(Boolean); // Filter out null/empty values


                          // Handle highlights (string or array) - copied from SearchResult
                          let highlightsList = [];
                          if (typeof data.travelHilight === 'string') {
                              highlightsList = data.travelHilight.split(/; |\n/).map(h => h.trim()).filter(h => h);
                              if (highlightsList.length <= 1 && data.travelHilight.length > 0) {
                                highlightsList = [data.travelHilight];
                              } else if (highlightsList.length === 0 && data.travelHilight) {
                                highlightsList = [data.travelHilight]
                              }
                          } else if (Array.isArray(data.travelHilight)) {
                              highlightsList = data.travelHilight.map(h => String(h || '').trim()).filter(h => h);
                          }
                          const displayedHighlights = highlightsList.slice(0, 3); // Show max 3

                          return (
                              <Link
                                  key={doc.id}
                                  to={`/travel-package/${slug}`}
                                  className="category-package-card" // Use a specific class, styled like search-result-card-new
                              >
                                  <div className="card-new-image-container">
                                      <img
                                          src={data.iconImageUrl || '/placeholder-image.jpg'}
                                          alt={data.title || 'Travel Package'}
                                          className="card-new-image"
                                          loading="lazy"
                                          onError={(e) => { e.target.src = '/placeholder-image.jpg'; }}
                                      />
                                      {data.isPremium && <span className="card-premium-badge-category">Premium</span>}
                                  </div>
                                  <div className="card-new-data">
                                      <h3 className="card-new-title">{data.title || 'Untitled Package'}</h3>

                                      {/* Display Combined Details */}
                                      {details.length > 0 && (
                                         <p className="card-new-duration">
                                           {details.map((detail, index) => (
                                               <span key={index} className='card-new-duration-child'>
                                                   {detail}
                                               </span>
                                           ))}
                                         </p>
                                      )}


                                      {/* Highlights Section */}
                                      {displayedHighlights.length > 0 && (
                                          <div className="pack-card-new-highlights">
                                            <ul> {/* Added UL wrapper */}
                                              {displayedHighlights.map((highlight, index) => (
                                                  <li key={index}>
                                                    <FaCheckCircle className="card-new-icon highlight-icon-category" />
                                                    <span>{truncateText(highlight, 8)}</span>
                                                  </li>
                                              ))}
                                              {/* Indicate if more highlights exist */}
                                              {highlightsList.length > displayedHighlights.length && <li>...</li>}
                                            </ul>
                                          </div>
                                      )}

                                      {/* Price Section */}
                                      {displayPrice !== null && (
                                          <div className="card-new-price-section">
                                              <span className="card-new-offer-price">
                                                  {formatCurrency(displayPrice)}
                                              </span>
                                              {originalPrice !== null && (
                                                  <span className="card-new-original-price">
                                                      {formatCurrency(originalPrice)}
                                                  </span>
                                              )}
                                              <span className="card-new-price-tag"> per person</span>
                                          </div>
                                      )}

                                      {/* View Details Prompt (optional) */}
                                       <div className="card-new-details-prompt">
                                          View Details <FaArrowRight />
                                      </div>
                                  </div>
                              </Link>
                          );
                      })}
                  </div>
              ) : (
                  // Simple No Results Message
                  <div className="category-no-results">
                      <p>No packages found for "{subCategory}" in the "{category}" category.</p>
                      <p>Try exploring other categories or refining your search.</p>
                      <Link to="/" className="category-no-results-button">Back to Home</Link>
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};

