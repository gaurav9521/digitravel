import React from 'react';
import './FilterSidebar.css';

// --- Helper Component for Filter Sections ---
const FilterSection = ({ title, children }) => {
  const [isOpen, setIsOpen] = React.useState(true);

  return (
    <div className="filter-section">
      <button
        className="filter-section-header"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span>{title}</span>
        <span className={`filter-toggle-icon ${isOpen ? 'open' : ''}`}>▲</span>
      </button>
      {isOpen && <div className="filter-section-content">{children}</div>}
    </div>
  );
};

// --- Main Filter Sidebar ---
// Note: This component now uses filters and setFilters from props.
// It also expects an `applyFilters` prop which is a function
// that your parent component should implement to reapply filtering.
const FilterSidebar = ({
  filters,
  setFilters,
  availableCities,         // Array of cities from parent
  availableHotelCategories, // Array of hotel categories from parent
  availablePackageTypes,   // Array of package types from parent
  resetFilters,            // Function to reset filters
  applyFilters             // Function to apply the current filters
}) => {

  // --- Handler Functions ---

  // Duration (in Nights)
  const handleDurationChange = (e) => {
    const value = parseInt(e.target.value, 10);
    setFilters((prev) => ({
      ...prev,
      durationNights: value,
    }));
  };

  // Flight Option (Dropdown)
  const handleFlightChange = (e) => {
    setFilters((prev) => ({
      ...prev,
      withFlight: e.target.value,
    }));
  };

  // Premium Option (Dropdown)
  const handlePremiumChange = (e) => {
    setFilters((prev) => ({
      ...prev,
      isPremium: e.target.value,
    }));
  };

  // Budget (Single slider)
  const handleBudgetChange = (e) => {
    const value = parseInt(e.target.value, 10);
    setFilters((prev) => ({
      ...prev,
      budget: value,
    }));
  };

  const handleBudgetBracketChange = (e) => {
    const { value, checked } = e.target;
    setFilters((prev) => ({
      ...prev,
      budgetBrackets: checked
        ? [...prev.budgetBrackets, value]
        : prev.budgetBrackets.filter((bracket) => bracket !== value),
    }));
  };

  const handleCheckboxChange = (e, filterKey) => {
    const { value, checked } = e.target;
    setFilters((prev) => ({
      ...prev,
      [filterKey]: checked
        ? [...prev[filterKey], value]
        : prev[filterKey].filter((item) => item !== value),
    }));
  };

  // Example budget brackets (optional)
  const budgetBrackets = [
    { label: '< ₹1,05,000', value: '<105000' },
    { label: '₹1,05,000 - ₹1,30,000', value: '105000-130000' },
    { label: '₹1,30,000 - ₹1,90,000', value: '130000-190000' },
    { label: '> ₹1,90,000', value: '>190000' },
  ];

  return (
    <div className="filter-sidebar">
      <div className="filter-header">
        <h4>FILTERS</h4>
        <button onClick={resetFilters} className="clear-filters-btn">
          Clear All
        </button>
      </div>

      {/* Duration Filter */}
      <FilterSection title="Duration (in Nights)">
        <div className="filter-slider-container">
          <input
            type="range"
            name="durationNights"
            min="1"
            max="30"
            value={filters.durationNights}
            onChange={handleDurationChange}
            className="filter-slider"
          />
          <div className="filter-slider-labels">
            <span>{filters.durationNights} Night{filters.durationNights !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </FilterSection>

      {/* Flight Filter */}
      <FilterSection title="Flight">
        <div className="filter-dropdown-container">
          <select 
            value={filters.withFlight} 
            onChange={handleFlightChange} 
            className="filter-dropdown"
          >
            <option value="All">All</option>
            <option value="With Flight">With Flight</option>
            <option value="Without Flight">Without Flight</option>
          </select>
        </div>
      </FilterSection>

      {/* Premium Filter */}
      <FilterSection title="Premium Packages">
        <div className="filter-dropdown-container">
          <select 
            value={filters.isPremium}
            onChange={handlePremiumChange}
            className="filter-dropdown"
          >
            <option value="All">All</option>
            <option value="Yes">Yes</option>
            <option value="No">No</option>
          </select>
        </div>
      </FilterSection>

      {/* Budget Filter */}
      <FilterSection title="Budget (per person)">
        <div className="filter-slider-container">
          <input
            type="range"
            name="budget"
            min="10000"
            max="1000000"
            step="5000"
            value={filters.budget}
            onChange={handleBudgetChange}
            className="filter-slider"
          />
          <div className="filter-slider-labels">
            <span>₹{filters.budget.toLocaleString('en-IN')}</span>
          </div>
        </div>
        <div className="filter-checkbox-group vertical">
          {budgetBrackets.map((bracket) => (
            <label key={bracket.value} className="filter-checkbox-label">
              <input
                type="checkbox"
                value={bracket.value}
                checked={filters.budgetBrackets.includes(bracket.value)}
                onChange={handleBudgetBracketChange}
              />
              {bracket.label}
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Hotel Category Filter */}
      {availableHotelCategories.length > 0 && (
        <FilterSection title="Hotel Category">
          <div className="filter-checkbox-group vertical">
            {availableHotelCategories.map((category) => (
              <label key={category} className="filter-checkbox-label">
                <input
                  type="checkbox"
                  value={category}
                  checked={filters.hotelCategories.includes(category)}
                  onChange={(e) => handleCheckboxChange(e, 'hotelCategories')}
                />
                {category}
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Cities Filter */}
      {availableCities.length > 0 && (
        <FilterSection title="Cities">
          <div className="filter-checkbox-group vertical">
            {availableCities.map((city) => (
              <label key={city} className="filter-checkbox-label">
                <input
                  type="checkbox"
                  value={city}
                  checked={filters.cities.includes(city)}
                  onChange={(e) => handleCheckboxChange(e, 'cities')}
                />
                {city}
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Package Type Filter */}
      {availablePackageTypes.length > 0 && (
        <FilterSection title="Package Type">
          <div className="filter-checkbox-group vertical">
            {availablePackageTypes.map((type) => (
              <label key={type} className="filter-checkbox-label">
                <input
                  type="checkbox"
                  value={type}
                  checked={filters.packageTypes.includes(type)}
                  onChange={(e) => handleCheckboxChange(e, 'packageTypes')}
                />
                {type}
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Apply Filter Button */}
      <div className="apply-filter-container">
        <button 
          className="apply-filter-btn" 
          onClick={() => applyFilters(filters)}
        >
          Apply Filter
        </button>
      </div>
    </div>
  );
};

export default FilterSidebar;
