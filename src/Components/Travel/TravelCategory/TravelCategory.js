import React, { useState, useEffect } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { textdb, storage } from '../../firebase';
import { collection, doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { Link } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './TravelCategory.css';

// Utility to generate a slug from text (optional)
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// Category options with a value for each type
const categoryOptions = [
  { label: "City", value: "city" },
  { label: "India Tour", value: "indiaTour" },
  { label: "Visa-free Destination", value: "visaFree" },
  { label: "International Destinations", value: "international" }
];

export const TravelCategory = () => {
  // Track the active tab/category
  const [activeTab, setActiveTab] = useState('city');
  // Common field for all categories
  const [name, setName] = useState('');
  // Fields required for non-city types
  const [startingPrice, setStartingPrice] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  // New state for hero image
  const [heroImage, setHeroImage] = useState(null);
  const [heroImagePreview, setHeroImagePreview] = useState(null);
  // To track if we are editing an existing document
  const [editId, setEditId] = useState(null);

  // Fetch all documents from the "TravelCategory" collection
  const [categories, loading, error] = useCollection(collection(textdb, 'TravelCategory'));

  // Create preview for main image
  useEffect(() => {
    if (image) {
      const url = URL.createObjectURL(image);
      setImagePreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setImagePreview(null);
    }
  }, [image]);

  // Create preview for hero image
  useEffect(() => {
    if (heroImage) {
      const url = URL.createObjectURL(heroImage);
      setHeroImagePreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setHeroImagePreview(null);
    }
  }, [heroImage]);

  // Reset the form fields
  const resetForm = () => {
    setName('');
    setStartingPrice('');
    setImage(null);
    setHeroImage(null);
    setEditId(null);
  };

  // Handle file input change for main image upload
  const handleImageChange = (e) => {
    if (e.target.files.length > 0) {
      setImage(e.target.files[0]);
    }
  };

  // Handle file input change for hero image upload
  const handleHeroImageChange = (e) => {
    if (e.target.files.length > 0) {
      setHeroImage(e.target.files[0]);
    }
  };

  // Handle upload (or update) of the entry
  const handleUpload = async () => {
    if (!name) {
      toast.error('Name is required');
      return;
    }
    // For non-city categories, ensure starting price, image, and hero image are provided
    if (activeTab !== 'city') {
      if (!startingPrice) {
        toast.error('Starting Price is required');
        return;
      }
      if (!image && !editId) {
        toast.error('Image is required');
        return;
      }
      if (!heroImage && !editId) {
        toast.error('Hero Image is required');
        return;
      }
    }
    toast.info('Processing...', { autoClose: 2000 });
    try {
      let imageUrl = '';
      let heroImageUrl = '';
      if (activeTab !== 'city') {
        // Upload or reuse main image
        if (image) {
          const imageRef = ref(storage, `TravelCategory/${image.name}`);
          await uploadBytes(imageRef, image);
          imageUrl = await getDownloadURL(imageRef);
        } else if (editId) {
          const docRef = doc(textdb, 'TravelCategory', editId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            imageUrl = docSnap.data().imageUrl;
          }
        }
        // Upload or reuse hero image
        if (heroImage) {
          const heroImageRef = ref(storage, `TravelCategory/hero_${heroImage.name}`);
          await uploadBytes(heroImageRef, heroImage);
          heroImageUrl = await getDownloadURL(heroImageRef);
        } else if (editId) {
          const docRef = doc(textdb, 'TravelCategory', editId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            heroImageUrl = docSnap.data().heroImageUrl;
          }
        }
      }
      const timestamp = new Date();
      const slug = generateSlug(name);
      const docRef = editId 
        ? doc(textdb, 'TravelCategory', editId)
        : doc(collection(textdb, 'TravelCategory'));

      await setDoc(docRef, {
        type: activeTab,
        name,
        slug,
        startingPrice: activeTab !== 'city' ? startingPrice : null,
        imageUrl: activeTab !== 'city' ? imageUrl : null,
        heroImageUrl: activeTab !== 'city' ? heroImageUrl : null,
        timestamp
      });

      toast.success(editId ? 'Updated successfully!' : 'Uploaded successfully!');
      resetForm();
    } catch (err) {
      console.error('Error uploading data:', err);
      toast.error('Error uploading data');
    }
  };

  // Populate form fields for editing an entry
  const handleEdit = (docId, data) => {
    setEditId(docId);
    setName(data.name);
    if (activeTab !== 'city') {
      setStartingPrice(data.startingPrice);
      setImagePreview(data.imageUrl);
      setHeroImagePreview(data.heroImageUrl);
    }
  };

  // Delete an entry (and its images if present)
  const handleDelete = async (docId, imageUrl, heroImageUrl) => {
    try {
      const docRef = doc(textdb, 'TravelCategory', docId);
      await deleteDoc(docRef);
      if (imageUrl) {
        const imagePath = decodeURIComponent(imageUrl.split('/o/')[1].split('?')[0]);
        const imageRef = ref(storage, imagePath);
        await deleteObject(imageRef);
      }
      if (heroImageUrl) {
        const heroImagePath = decodeURIComponent(heroImageUrl.split('/o/')[1].split('?')[0]);
        const heroImageRef = ref(storage, heroImagePath);
        await deleteObject(heroImageRef);
      }
      toast.success('Deleted successfully!');
    } catch (err) {
      console.error('Error deleting:', err);
      toast.error('Error deleting data');
    }
  };

  return (
    <div className="travel-category-container">
      <h2 className="title">Travel Category Management</h2>

      {/* Tabs to switch between the four categories */}
      <div className="tabs">
        {categoryOptions.map((option) => (
          <button
            key={option.value}
            className={`tab-button ${activeTab === option.value ? 'active' : ''}`}
            onClick={() => { 
              setActiveTab(option.value); 
              resetForm();
            }}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Form Section */}
      <div className="form-section">
        <h3>{editId ? 'Edit' : 'Upload'} {categoryOptions.find(opt => opt.value === activeTab)?.label}</h3>
        <div className="form-row">
          <label>Name:</label>
          <input 
            type="text" 
            value={name} 
            onChange={(e)=> setName(e.target.value)} 
            placeholder="Enter name" 
          />
        </div>
        {activeTab !== 'city' && (
          <>
            <div className="form-row">
              <label>Starting Price:</label>
              <input 
                type="number" 
                value={startingPrice} 
                onChange={(e)=> setStartingPrice(e.target.value)} 
                placeholder="Enter starting price" 
              />
            </div>
            <div className="form-row">
              <label>Image:</label>
              <input type="file" onChange={handleImageChange} />
              {imagePreview && (
                <img src={imagePreview} alt="Preview" className="image-preview" />
              )}
            </div>
            <div className="form-row">
              <label>Hero Image:</label>
              <input type="file" onChange={handleHeroImageChange} />
              {heroImagePreview && (
                <img src={heroImagePreview} alt="Hero Preview" className="image-preview" />
              )}
            </div>
          </>
        )}
        <button onClick={handleUpload} className="upload-btn">
          {editId ? 'Update' : 'Upload'}
        </button>
      </div>

      <hr />

      {/* Display Section */}
      <h3>{categoryOptions.find(opt => opt.value === activeTab)?.label} List</h3>
      {loading && <p>Loading...</p>}
      {error && <p>Error loading data</p>}
      <div className="list-section">
        {categories &&
          categories.docs
            .filter((doc) => doc.data().type === activeTab)
            .map((docSnapshot) => {
              const data = docSnapshot.data();
              // Build card content
              const cardContent = (
                <div className="list-card">
                  <p className="item-name">{data.name}</p>
                  {activeTab !== 'city' && data.imageUrl && (
                    <img src={data.imageUrl} alt={data.name} className="list-image" />
                  )}
                  {activeTab !== 'city' && data.heroImageUrl && (
                    <img src={data.heroImageUrl} alt={`${data.name} Hero`} className="list-image" />
                  )}
                  {activeTab !== 'city' && (
                    <p className="starting-price">Starting from: {data.startingPrice}</p>
                  )}
                  <div className="actions">
                    <button onClick={() => handleEdit(docSnapshot.id, data)} className="small-btn">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(docSnapshot.id, data.imageUrl, data.heroImageUrl)} className="small-btn">
                      Delete
                    </button>
                  </div>
                </div>
              );

              // For non-city categories, wrap the card content in a Link that passes both the main category and subCategory (name)
              return activeTab === 'city' ? (
                <div key={docSnapshot.id}>{cardContent}</div>
              ) : (
                <Link
                  key={docSnapshot.id}
                  // to={`/categoryPackages/${activeTab}/${encodeURIComponent(data.name)}`}
                  className="list-card-link"
                >
                  {cardContent}
                </Link>
              );
            })}
      </div>

      <ToastContainer />
    </div>
  );
};
