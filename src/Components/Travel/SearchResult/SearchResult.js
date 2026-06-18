import React, { useMemo, useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection } from 'firebase/firestore';
import { textdb } from '../../firebase'; // Adjust path as needed
import { FaArrowRight, FaFilter, FaTimes, FaClock, FaCheckCircle } from "react-icons/fa";
import Lottie from "lottie-react";
import noResultsAnimation from './T1ExNKearz.json'; // Adjust path as needed
import './SearchResult.css'; // Adjust path and ensure CSS is correctly styled
import Load from '../../Load/Load'; // Adjust path as needed
import FilterSidebar from './FilterSection'; // Adjust path as needed

// --- Utility Functions (Keep existing ones) ---
const generateSlug = (text = '') =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

const truncateText = (text = '', maxLength) => {
    if (!text || typeof text !== 'string') return '';
    const words = text.split(' ').filter(Boolean);
    return words.length > maxLength
        ? words.slice(0, maxLength).join(' ') + '...'
        : text;
};

const formatCurrency = (value) => {
  const number = Number(value);
  if (isNaN(number)) return 'N/A';
  return number.toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
  });
};

const checkBudgetBracket = (price, brackets) => {
    if (!Array.isArray(brackets) || brackets.length === 0) return true;
    if (isNaN(price)) return false;

    for (const bracket of brackets) {
        switch (bracket) {
            case '<105000': if (price < 105000) return true; break;
            case '105000-130000': if (price >= 105000 && price <= 130000) return true; break;
            case '130000-190000': if (price >= 130000 && price <= 190000) return true; break;
            case '>190000': if (price > 190000) return true; break;
            default: break;
        }
    }
    return false;
};

// --- Default Filter State ---
const defaultFilters = {
    durationNights: 1,
    withFlight: 'All', // Sidebar filter for flight option ('All', 'With Flight', 'Without Flight')
    isPremium: 'All', // ('All', 'Yes', 'No')
    budget: 0,
    budgetBrackets: [],
    // Keep these empty if FilterSidebar component expects them, even if data isn't available
    hotelCategories: [],
    cities: [],
    packageTypes: [],
};

// --- SearchResult Component ---
const SearchResult = () => {
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);

    // --- Extract Search Parameters ---
    const departureDateQuery = searchParams.get('departureDate')?.trim() || '';
    const destinationQuery = searchParams.get('arrivalLocation')?.trim() || '';
    // --- UPDATED: Extract 'flightOption' instead of 'tripType' ---
    const flightOptionQuery = searchParams.get('flightOption')?.trim() || ''; // Expecting "With Flight" or "Without Flight"
    const travelClassQuery = searchParams.get('travelClass')?.trim() || ''; // "Economy", "Business"

    // --- Component State ---
    const [filters, setFilters] = useState(() => {
        // Initialize filters from defaults
        const initialFilters = { ...defaultFilters };
        // Keep potentially unused filter arrays if FilterSidebar renders controls for them
        initialFilters.hotelCategories = [];
        initialFilters.cities = [];
        initialFilters.packageTypes = [];
        return initialFilters;
    });
    const [showFiltersMobile, setShowFiltersMobile] = useState(false);

    // --- Firestore Data Fetching ---
    const [travelpackages, loadingPackages, errorPackages] = useCollection(
        collection(textdb, 'Travelpackage')
    );
    const [travelCategories, loadingCategories, errorCategories] = useCollection(
        collection(textdb, 'TravelCategory')
    );

    // --- Effects ---
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [location.search]); // Re-scroll on any search change

    // --- Calculate Available Filter Options (Keep existing logic, though may yield empty arrays) ---
    const { availableCities, availableHotelCategories, availablePackageTypes } = useMemo(() => {
        if (loadingPackages || !travelpackages) {
            return { availableCities: [], availableHotelCategories: [], availablePackageTypes: [] };
        }
        // Logic to extract options from packages (currently commented out as fields might not exist)
        // ... (keep existing commented-out logic if needed for future fields) ...
        return {
            availableCities: [],
            availableHotelCategories: [],
            availablePackageTypes: [],
        };
    }, [travelpackages, loadingPackages]);

    // --- Find Matching Category for Hero Section ---
    const matchedCategory = useMemo(() => {
        if (loadingCategories || !travelCategories || travelCategories.empty || !destinationQuery) {
            return null;
        }
        return travelCategories.docs.find(doc =>
            doc.data()?.name?.trim().toLowerCase() === destinationQuery.toLowerCase()
        );
    }, [travelCategories, loadingCategories, destinationQuery]);


    // --- Filter Packages Based on URL Params and Sidebar Filters ---
    const filteredResults = useMemo(() => {
        if (loadingPackages || !travelpackages) return [];

        console.log("--- Filtering Start ---");
        // --- UPDATED: Log the correct URL parameters ---
        console.log("URL Params:", { destinationQuery, departureDateQuery, flightOptionQuery, travelClassQuery });
        console.log("Sidebar Filters:", filters);
        console.log(`Packages to filter: ${travelpackages.docs.length}`);

        const results = travelpackages.docs.filter((doc) => {
            const data = doc.data();
            if (!data) return false;

            const packageTitle = data.title || `ID: ${doc.id}`; // For logging

            // === URL PARAMETER FILTERS ===

            // --- 1. URL: Destination Filter (Compares with package's subCategory) ---
            if (destinationQuery) {
                 const packageSubCategory = data.subCategory; // Assumes 'subCategory' holds the destination name like "Dubai"
                 const queryLower = destinationQuery.toLowerCase();
                 let packageSubCatLower = null;
                 if (packageSubCategory && typeof packageSubCategory === 'string') {
                      packageSubCatLower = packageSubCategory.trim().toLowerCase();
                 }
                 console.log(`  [${packageTitle}] Check Destination: Query='${queryLower}', Package SubCategory='${packageSubCatLower}'`);
                 if (packageSubCatLower !== queryLower) {
                     console.log(`    -> FILTERED OUT (Destination/SubCategory mismatch)`);
                     return false;
                 }
             }

            // --- 2. URL: Departure Date Filter ---
            if (departureDateQuery) {
              try {
                let packageDateStr = "";
                if (data.departureDate?.toDate) {
                  packageDateStr = data.departureDate.toDate().toISOString().split("T")[0];
                } else if (data.departureDate instanceof Date) {
                  packageDateStr = data.departureDate.toISOString().split("T")[0];
                } else if (typeof data.departureDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.departureDate)) {
                   packageDateStr = data.departureDate;
                }
                console.log(`  [${packageTitle}] Check Date: Query='${departureDateQuery}', Package Date='${packageDateStr}'`);
                if (!packageDateStr || packageDateStr < departureDateQuery) {
                  console.log(`    -> FILTERED OUT (Date mismatch)`);
                  return false;
                }
              } catch (dateError) {
                console.error(`Date processing error for package ${packageTitle}:`, dateError, data.departureDate);
              }
            }

            // --- 3. URL: Flight Option Filter (Uses URL 'flightOption' param) ---
            // This filter applies based *directly* on the TSearchBar selection.
            // It assumes the package data has a field like 'withFlight' storing "With Flight" or "Without Flight".
            // ** IMPORTANT: Adjust 'data.withFlight' below if your Firestore field name is different! **
            if (flightOptionQuery) {
                 const packageFlightStatus = data.withFlight; // <<< CHECK THIS FIELD NAME IN YOUR FIRESTORE DATA
                 const queryLower = flightOptionQuery.toLowerCase();
                 let packageStatusLower = null;

                 if (packageFlightStatus && typeof packageFlightStatus === 'string') {
                     packageStatusLower = packageFlightStatus.trim().toLowerCase();
                 }
                 console.log(`  [${packageTitle}] Check Flight Option (URL): Query='${queryLower}', Package Status='${packageStatusLower}'`);
                 // Check if the package status exactly matches the required flight option from the URL
                 if (packageStatusLower !== queryLower) {
                     console.log(`    -> FILTERED OUT (Flight Option mismatch - URL Param)`);
                     return false; // Package doesn't match the flight option from the search bar
                 }
            }


            // --- 4. URL: Travel Class Filter ---
            if (travelClassQuery) {
                 const packageTravelClass = data.travelClass;
                 const queryLower = travelClassQuery.toLowerCase();
                 let packageClassLower = null;
                 if(packageTravelClass && typeof packageTravelClass === 'string') {
                    packageClassLower = packageTravelClass.trim().toLowerCase();
                 }
                console.log(`  [${packageTitle}] Check Travel Class: Query='${queryLower}', Package='${packageClassLower}'`);
                if (packageClassLower !== queryLower) {
                    console.log(`    -> FILTERED OUT (Travel Class mismatch)`);
                    return false;
                }
            }

            // === SIDEBAR FILTER FILTERS ===
            // These filters apply based on the FilterSidebar component's state.

            // --- 5. Sidebar: Duration Filter ---
            const packageNights = parseInt(data.durationNights, 10);
            console.log(`  [${packageTitle}] Check Duration: Filter >= ${filters.durationNights}, Package='${packageNights}'`);
            if (!isNaN(packageNights) && packageNights < filters.durationNights) {
                console.log(`    -> FILTERED OUT (Duration too short)`);
                return false;
            }

            // --- 6. Sidebar: Flight Option Filter ---
            // This filter applies based on the *sidebar* selection ('All', 'With Flight', 'Without Flight').
            // It also assumes the 'withFlight' field exists in your data.
            // ** IMPORTANT: Adjust 'data.withFlight' below if your Firestore field name is different! **
            console.log(`  [${packageTitle}] Check Flight (Sidebar): Filter='${filters.withFlight}', Package Status='${data.withFlight}'`);
            if (filters.withFlight === 'With Flight' && data.withFlight !== 'With Flight') {
                 console.log(`    -> FILTERED OUT (Flight Option - Sidebar Expected 'With Flight')`);
                 return false;
            }
             if (filters.withFlight === 'Without Flight' && data.withFlight !== 'Without Flight') {
                console.log(`    -> FILTERED OUT (Flight Option - Sidebar Expected 'Without Flight')`);
                return false;
             }
             // If filters.withFlight is 'All', this filter passes.

            // --- 7. Sidebar: Premium Filter ---
            // Assumes 'isPremium' field stores "Yes" or "No".
            console.log(`  [${packageTitle}] Check Premium: Filter='${filters.isPremium}', Package isPremium='${data.isPremium}'`);
            if (filters.isPremium === 'Yes' && data.isPremium !== 'Yes') {
                 console.log(`    -> FILTERED OUT (Premium Status - Expected 'Yes')`);
                 return false;
            }
             if (filters.isPremium === 'No' && data.isPremium !== 'No') {
                console.log(`    -> FILTERED OUT (Premium Status - Expected 'No')`);
                 return false;
            }
            // If filters.isPremium is 'All', this filter passes.

            // --- Price Calculation for Budget Filters ---
            let priceForFiltering = NaN;
            if (data.offerPrice !== undefined && data.offerPrice !== null && !isNaN(parseFloat(data.offerPrice))) {
                priceForFiltering = parseFloat(data.offerPrice);
            } else if (data.price !== undefined && data.price !== null && !isNaN(parseFloat(data.price))) {
                priceForFiltering = parseFloat(data.price);
            }
             console.log(`  [${packageTitle}] Price for Filtering: ${priceForFiltering}`);

            // --- 8. Sidebar: Minimum Budget Threshold ---
            if (filters.budget > 0) {
                 console.log(`    Check Min Budget: Filter >= ${filters.budget}`);
                 if (isNaN(priceForFiltering) || priceForFiltering < filters.budget) {
                    console.log(`      -> FILTERED OUT (Min Budget)`);
                    return false;
                 }
            }

            // --- 9. Sidebar: Budget Brackets ---
            if (filters.budgetBrackets && filters.budgetBrackets.length > 0) {
                 console.log(`    Check Budget Brackets: Filter='${filters.budgetBrackets.join(', ')}'`);
                 if (isNaN(priceForFiltering) || !checkBudgetBracket(priceForFiltering, filters.budgetBrackets)) {
                    console.log(`      -> FILTERED OUT (Budget Bracket)`);
                    return false;
                 }
            }

            // --- Filters for fields potentially NOT in data (Keep commented out/disabled if fields don't exist) ---
            // --- 10. Sidebar: Hotel Category (DISABLED - Field assumed not present) ---
            // --- 11. Sidebar: Cities (DISABLED - Field assumed not present) ---
            // --- 12. Sidebar: Package Type (DISABLED - Field assumed not present) ---

            // --- Package passed all active filters ---
            console.log(`  [${packageTitle}]: PASSED ALL FILTERS`);
            return true;
        });

        console.log(`--- Filtering End: ${results.length} matched ---`);
        return results;

    }, [
        travelpackages, loadingPackages,
        // --- UPDATED: Dependency array uses new/correct URL params ---
        destinationQuery, departureDateQuery, flightOptionQuery, travelClassQuery,
        filters // The whole filters object from sidebar state
    ]);

    // --- Event Handlers ---
    const resetFilters = () => {
        console.log("Resetting sidebar filters.");
         setFilters({
            ...defaultFilters,
            hotelCategories: [], // Ensure these are reset too
            cities: [],
            packageTypes: []
         });
    };

    const handleApplyFilters = () => {
        console.log("Applying filters (closing mobile overlay).");
        setShowFiltersMobile(false);
    };

    // --- Render Logic ---

    if (loadingPackages || loadingCategories) return <Load />;
    if (errorPackages || errorCategories) {
      // Basic error display, consider more robust logging/reporting
      console.error("Firestore Loading Error:", errorPackages || errorCategories);
      return <div className="error-message">Could not load package data. Please try again later.</div>;
    }

    const heroData = matchedCategory?.data();

    return (
        <div className="search-result-page-container">
            {/* --- Hero Section --- */}
            {heroData && heroData.heroImageUrl ? (
                 <div className="search-result-hero">
                    {/* ... existing hero image and overlay ... */}
                     <img
                        src={heroData.heroImageUrl}
                        alt={heroData.name || destinationQuery || 'Explore Destinations'}
                        className="search-result-hero-image"
                        loading="lazy"
                        onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <div className="search-result-hero-overlay">
                        <h1 className="search-result-hero-title">
                            {heroData.name || destinationQuery || 'Discover Your Adventure'}
                        </h1>
                        <p className="search-result-hero-subtitle">
                            {heroData.description || `Explore curated packages ${destinationQuery ? `for ${destinationQuery}` : ''}`}
                        </p>
                    </div>
                </div>
            ) : destinationQuery ? (
                 <div className="search-results-header fallback-header">
                    <h1 className="search-result-heading">Packages for {destinationQuery}</h1>
                 </div>
            ) : (
                 <div className="search-results-header fallback-header">
                    <h1 className="search-result-heading">Available Packages</h1>
                 </div>
            )}

            {/* --- Mobile Filter Toggles --- */}
            <div className="mobile-filter-button-container">
                 <button className="mobile-filter-button" onClick={() => setShowFiltersMobile(true)}>
                    <FaFilter /> Filters ({filteredResults.length})
                </button>
                <button className="mobile-reset-button" onClick={resetFilters}>
                    Reset
                </button>
            </div>

            {/* --- Main Content Area --- */}
            <div className="search-content-area">
                {/* --- Left Sidebar (Filters - Desktop) --- */}
                <aside className="search-result-leftside">
                     <FilterSidebar
                        filters={filters}
                        setFilters={setFilters}
                        // Pass available options (likely empty for these fields)
                        availableCities={availableCities}
                        availableHotelCategories={availableHotelCategories}
                        availablePackageTypes={availablePackageTypes}
                        resetFilters={resetFilters}
                        applyFilters={handleApplyFilters} // applyFilters might not be needed if state changes instantly apply
                    />
                </aside>

                {/* --- Right Side (Search Results) --- */}
                <main className="search-results-main">
                    <p className="search-result-count">
                         Showing {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''}
                        {destinationQuery ? ` for ${destinationQuery}` : ''}
                    </p>

                    {/* Results List or No Results Message */}
                    {filteredResults.length > 0 ? (
                        <div className="search-results-list">
                            {filteredResults.map((doc) => {
                                const data = doc.data() || {};
                                const packageId = doc.id;
                                const slug = data.slug || generateSlug(data.title || packageId);

                                // Price Calculation (same as before)
                                const price = parseFloat(data.price);
                                const offerPrice = parseFloat(data.offerPrice);
                                const displayPrice = !isNaN(offerPrice) ? offerPrice : (!isNaN(price) ? price : null);
                                const originalPrice = !isNaN(offerPrice) && !isNaN(price) && offerPrice < price ? price : null;
                                const discountPercent = originalPrice ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100) : 0;

                                // Duration String (same as before)
                                const durationString = data.travelDuration ||
                                                      ((data.durationDays && data.durationNights)
                                                         ? `${data.durationDays}D/${data.durationNights}N`
                                                         : (data.durationNights ? `${data.durationNights} Nights` : null));

                                // Highlights Processing (same as before)
                                let highlightsList = [];
                                if (Array.isArray(data.travelHilight)) {
                                    highlightsList = data.travelHilight.map(h => String(h || '').trim()).filter(Boolean);
                                } else if (typeof data.travelHilight === 'string') {
                                    highlightsList = data.travelHilight.split(/;|\n|,/).map(h => h.trim()).filter(Boolean);
                                }
                                const displayedHighlights = highlightsList.slice(0, 3);

                                return (
                                    <Link
                                        key={packageId}
                                        to={`/travel-package/${slug}`}
                                        state={{ packageId: packageId }}
                                        className="search-result-card-new"
                                        aria-label={`View details for ${data.title || 'package'}`}
                                    >
                                        {/* Image Section */}
                                        <div className="card-new-image-container">
                                            {/* ... existing image and badges ... */}
                                             <img
                                                src={data.iconImageUrl || '/images/placeholder-image.jpg'}
                                                alt={data.title || 'Travel Package'}
                                                className="card-new-image"
                                                loading="lazy"
                                                onError={(e) => { e.target.src = '/images/placeholder-image.jpg'; }}
                                            />
                                            {data.isPremium === 'Yes' && <span className="card-badge card-premium-badge">Premium</span>}
                                            {discountPercent > 0 && <span className="card-badge card-discount-badge">Save {discountPercent}%</span>}
                                        </div>

                                        {/* Data Section */}
                                        <div className="card-new-data">
                                            <h3 className="card-new-title">{data.title || 'Untitled Package'}</h3>

                                            {/* Info line: Includes Duration, Class, Flight Status, and potentially old Trip Type */}
                                            <div className="card-new-info-line">
                                                {durationString && <span className='card-info-item'><FaClock className="card-new-icon" /> {durationString}</span>}
                                                {/* Display Flight Status from data */}
                                                {data.withFlight && <span className='card-info-item'>{data.withFlight}</span>}
                                                {data.travelClass && <span className='card-info-item'>{data.travelClass}</span>}
                                                {/* Optionally keep displaying tripType if it exists and is meaningful */}
                                                {/* {data.tripType && <span className='card-info-item'>{data.tripType}</span>} */}
                                            </div>

                                            {/* Highlights (same as before) */}
                                            {displayedHighlights.length > 0 && (
                                                 <ul className="card-new-highlights">
                                                     {displayedHighlights.map((highlight, index) => (
                                                        <li key={index}>
                                                            <FaCheckCircle className="card-new-icon highlight-icon" />
                                                            <span>{truncateText(highlight, 6)}</span>
                                                        </li>
                                                    ))}
                                                    {highlightsList.length > displayedHighlights.length && (
                                                        <li className='more-highlights'>+ {highlightsList.length - displayedHighlights.length} more</li>
                                                    )}
                                                </ul>
                                            )}

                                            {/* Price (same as before) */}
                                             <div className="card-new-price-section">
                                                {/* ... existing price display logic ... */}
                                                {displayPrice !== null ? (
                                                    <>
                                                        {originalPrice !== null && (
                                                            <span className="card-new-original-price">
                                                                {formatCurrency(originalPrice)}
                                                            </span>
                                                        )}
                                                        <span className="card-new-offer-price">
                                                            {formatCurrency(displayPrice)}
                                                        </span>
                                                        <span className="card-new-price-tag"> per person</span>
                                                    </>
                                                ) : (
                                                    <span className="card-new-price-tag">Price on request</span>
                                                )}
                                            </div>

                                            {/* Details Prompt */}
                                            <div className="card-new-details-prompt">
                                                View Details <FaArrowRight />
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        // No Results View (same as before)
                        <div className="no-results-container">
                           {/* ... existing no results Lottie animation and text ... */}
                            <div className="no-results-animation">
                                <Lottie animationData={noResultsAnimation} loop={true} style={{ width: '180px', height: '180px', marginBottom: '1rem' }} />
                            </div>
                            <p className="no-results-text">No packages match your current search and filters.</p>
                            <p className="no-results-suggestion">Try adjusting filters or searching for a different destination.</p>
                            <button onClick={resetFilters} className="no-results-reset-button">
                                Reset Filters
                            </button>
                        </div>
                    )}
                </main>
            </div>

            {/* --- Mobile Filter Overlay --- */}
             {showFiltersMobile && (
                <div className="mobile-filters-overlay" onClick={() => setShowFiltersMobile(false)} >
                    <div className="mobile-filters-container" onClick={(e) => e.stopPropagation()} >
                       {/* ... existing mobile filter header ... */}
                        <div className="mobile-filters-header">
                            <h3>Filter Packages</h3>
                            <button className="close-mobile-filters" onClick={() => setShowFiltersMobile(false)} aria-label="Close filters">
                                <FaTimes />
                            </button>
                        </div>
                        <div className="mobile-filters-body">
                            {/* FilterSidebar reused here */}
                            <FilterSidebar
                                filters={filters}
                                setFilters={setFilters}
                                availableCities={availableCities}
                                availableHotelCategories={availableHotelCategories}
                                availablePackageTypes={availablePackageTypes}
                                resetFilters={resetFilters}
                                applyFilters={handleApplyFilters} // Needed to close overlay
                                isMobile={true}
                            />
                        </div>
                         {/* ... existing mobile filter footer ... */}
                         <div className="mobile-filters-footer">
                            <button
                              className="mobile-apply-filters-button"
                              onClick={handleApplyFilters} // Closes overlay and applies visually
                            >
                              Show {filteredResults.length} Packages
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchResult;