import React, { useEffect, useMemo } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
// Import query and where for optimized fetching
import { collection, query, where } from 'firebase/firestore';
import { textdb } from '../../firebase'; // Assuming firebase config is correct
import { Link } from 'react-router-dom';
import { CiCalendarDate } from "react-icons/ci"; // Note: CiCalendarDate is imported but not used
import { FaCheck } from "react-icons/fa";
import './AllCruisePackages.css';
import Load from '../../Load/Load'; // Assuming Load component exists

// Helper function to generate a slug (if one isn’t stored)
// Kept as it's used as a fallback
const generateSlug = (text = '') => { // Add default value for safety
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // Allow spaces and hyphens initially
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
};

// Removed unused truncateText function

const AllCruisePackages = () => {
  useEffect(() => {
    // Scroll to top on component mount
    window.scrollTo(0, 0);
  }, []);

  // *** OPTIMIZATION 1: Firestore Query ***
  // Create a query to fetch ONLY documents where cruise === "Yes"
  const packagesCollectionRef = collection(textdb, 'Travelpackage');
  const cruiseQuery = useMemo(() => // Memoize the query to prevent re-creation on every render
    query(packagesCollectionRef, where("cruise", "==", "Yes")),
    [packagesCollectionRef] // Dependency array
  );

  // Use the optimized query with the hook
  const [snapshot, loading, error] = useCollection(cruiseQuery);

  // *** OPTIMIZATION 2: Memoize Processed Data (Optional but good practice) ***
  // Process the data only when the snapshot changes
  const cruisePackages = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }, [snapshot]); // Dependency array ensures recalculation only when snapshot changes

  // Loading State
  if (loading) {
    // Consider centering the loader or giving it more structure
    return <div className="loading-container"><Load /></div>;
  }

  // Error State
  if (error) {
    // Provide a more user-friendly error message
    console.error("Firestore Error:", error); // Log detailed error for devs
    return <p className="error-message">Sorry, we couldn't load the cruise packages at this time. Please try again later.</p>;
  }

  // No Packages Found State
  if (!loading && cruisePackages.length === 0) {
      return (
        <div className='all-cruise-packages'>
          {/* Keep Hero Section consistent */}
          <div className='hero-section'>
             {/* ... (hero content remains the same) ... */}
             <div className='hero-overlay'></div>
             <div className='hero-content'>
               <h1 className='hero-title'>Cruise Packages</h1>
               <p className='hero-subtitle'>
                 Discover your perfect cruise experience with our exclusive offers.
               </p>
               <div className='scroll-indicator'>
                 <span className="arrow">↓</span>
               </div>
             </div>
          </div>
          <p className="no-packages-message">No cruise packages found matching your criteria.</p>
        </div>
      );
  }

  return (
    <div className='all-cruise-packages'>
      {/* Hero Section (No changes needed here structurally) */}
      <div className='hero-section'>
        <div className='hero-overlay'></div>
        <div className='hero-content'>
          <h1 className='hero-title'>Cruise Packages</h1>
          <p className='hero-subtitle'>
            Discover your perfect cruise experience with our exclusive offers.
          </p>
          <div className='scroll-indicator'>
            <span className="arrow">↓</span>
          </div>
        </div>
      </div>

      {/* Cruise Cards Grid */}
      <div className='cruise-grid'>
        {cruisePackages.map(pkg => { // Renamed 'doc' to 'pkg' for clarity (package)
          // Use slug from data if available, otherwise generate it
          const slug = pkg.slug || generateSlug(pkg.title);
          return (
            <Link
              key={pkg.id} // Use the unique Firestore document ID as key
              // *** OPTIMIZATION 3: Move inline styles to CSS ***
              className='cruise-link' // Add class for styling the link
              to={`/travel-package/${slug}`}
            >
              {/* data-aos is fine if AOS library is correctly initialized */}
              <div className='cruise-card' data-aos='fade-up'>
                <img
                  loading="lazy" // Good practice for images below the fold
                  className='cruise-card-image'
                  src={pkg.iconImageUrl}
                  alt={`${pkg.title || 'Cruise package'} image`} // More descriptive alt text
                  // onError is good for handling broken images
                  onError={(e) => {
                    console.warn("Image failed to load:", e.target.src);
                    // Optionally set a placeholder image:
                    // e.target.src = '/path/to/placeholder.png';
                  }}
                />
                <div className='cruise-card-data'>
                  {/* Consider making "Deals Of The Day" dynamic if needed */}
                  <div className='cruise-round-btn'>
                    Deals Of The Day
                  </div>
                  {/* Ensure pkg.travelDuration exists */}
                  {pkg.travelDuration && (
                    <div className='cruise-timline-tour'>
                      {pkg.travelDuration}
                    </div>
                  )}
                  {/* Use CSS class instead of inline style */}
                  <h3 className='cruise-card-title'>{pkg.title}</h3>
                  <hr className='heading-cruise-hr'/>

                  {/* Travel Highlight List (Already optimized to show 5) */}
                  {pkg.travelHilight && pkg.travelHilight.length > 0 && (
                    <ul className="travel-hilight-list">
                      {pkg.travelHilight.slice(0, 5).map((hilight, index) => (
                        // Using index as key is acceptable here if highlights don't have unique IDs
                        // and the list order is stable for a given package.
                        <li key={index}>
                          <FaCheck className="green-tick-icon" /> {hilight}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className='cruise-bottom-pricing'>
                    {/* Changed h4 to p for semantics, styled via CSS */}
                    <p className="cruise-offer-text"> Exclusive Offers<br/> At Checkout</p>
                    <p className="cruise-price-section">
                      <span className='cruise-price'> ₹{pkg.offerPrice}</span>/Person
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};


export default AllCruisePackages;