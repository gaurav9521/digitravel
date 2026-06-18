import React, { useState, useEffect } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { textdb, storage } from '../firebase';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  deleteDoc
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from 'firebase/storage';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './UploadCities.css';

// Utility function to generate a URL-friendly slug from text
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export const UploadCities = () => {
  // Form fields
  const [cityName, setCityName] = useState('');
  const [category, setCategory] = useState('');
  const [startingPrice, setStartingPrice] = useState('');
  const [image, setImage] = useState(null);

  // For editing
  const [editCityId, setEditCityId] = useState(null);

  // For previewing uploaded image
  const [imagePreview, setImagePreview] = useState(null);

  // Fetch existing cities from Firestore
  const [cities, loading, error] = useCollection(collection(textdb, 'Cities'));

  // Generate a preview when an image is selected
  useEffect(() => {
    if (image) {
      const url = URL.createObjectURL(image);
      setImagePreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setImagePreview(null);
    }
  }, [image]);

  // Handle file selection
  const handleImageChange = (e) => {
    if (e.target.files.length > 0) {
      setImage(e.target.files[0]);
    }
  };

  // Upload or update city data
  const handleUpload = async () => {
    if (!cityName || !category || !startingPrice || (!image && !editCityId)) {
      toast.error('Please fill in all fields');
      return;
    }

    toast.info('Processing...', { autoClose: 2000 });

    try {
      let imageUrl;
      const timestamp = new Date();
      const slug = generateSlug(cityName);

      // If editing, get the existing doc so we can reuse the image if no new image was selected
      const cityRef = editCityId
        ? doc(textdb, 'Cities', editCityId)
        : doc(collection(textdb, 'Cities'));

      let currentData = {};
      if (editCityId) {
        const currentDoc = await getDoc(cityRef);
        if (currentDoc.exists()) {
          currentData = currentDoc.data();
        }
      }

      // Upload new image if provided; otherwise use existing image
      if (image) {
        const imageRef = ref(storage, `Cities/${image.name}`);
        await uploadBytes(imageRef, image);
        imageUrl = await getDownloadURL(imageRef);
      } else {
        imageUrl = currentData.imageUrl;
      }

      // Save to Firestore
      await setDoc(cityRef, {
        cityName,
        category,
        startingPrice,
        imageUrl,
        slug,
        timestamp
      });

      toast.success(editCityId ? 'City updated successfully!' : 'City uploaded successfully!');

      // Reset fields
      setCityName('');
      setCategory('');
      setStartingPrice('');
      setImage(null);
      setEditCityId(null);
    } catch (err) {
      console.error('Error processing city:', err);
      toast.error('Error processing city');
    }
  };

  // Populate form fields for editing
  const handleEdit = (city) => {
    setCityName(city.cityName);
    setCategory(city.category);
    setStartingPrice(city.startingPrice);
    setEditCityId(city.id);
    // Clear out any new selected image so we don’t immediately overwrite
    setImage(null);
    setImagePreview(city.imageUrl || null);
  };

  // Delete city document and image from storage
  const handleDelete = async (cityId, imageUrl) => {
    try {
      const cityRef = doc(textdb, 'Cities', cityId);
      await deleteDoc(cityRef);

      // Delete the image from storage if it exists
      if (imageUrl) {
        const imagePath = decodeURIComponent(imageUrl.split('/o/')[1].split('?')[0]);
        const imageRef = ref(storage, imagePath);
        await deleteObject(imageRef);
      }

      toast.success('City deleted successfully!');
    } catch (err) {
      console.error('Error deleting city:', err);
      toast.error('Error deleting city');
    }
  };

  return (
    <div className="upload-cities-container">
      <h2 className="upload-cities-title">
        {editCityId ? 'Edit City' : 'Upload City'}
      </h2>

      {/* ====== FORM SECTION ====== */}
      <div className="upload-cities-form">
        <div className="form-row">
          <label>City Name:</label>
          <input
            type="text"
            value={cityName}
            onChange={(e) => setCityName(e.target.value)}
            placeholder="Enter city name"
          />
        </div>

        <div className="form-row">
          <label>Category Name:</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Enter category name"
          />
        </div>

        <div className="form-row">
          <label>Starting Price:</label>
          <input
            type="number"
            value={startingPrice}
            onChange={(e) => setStartingPrice(e.target.value)}
            placeholder="Enter starting price"
          />
        </div>

        <div className="form-row">
          <label>City Image:</label>
          <input type="file" onChange={handleImageChange} />
          {imagePreview && (
            <img
              src={imagePreview}
              alt="City Preview"
              className="city-image-preview"
            />
          )}
        </div>

        <button onClick={handleUpload} className="upload-btn">
          {editCityId ? 'Update' : 'Upload'}
        </button>
      </div>

      <hr className="divider" />

      {/* ====== LIST SECTION ====== */}
      <h2 className="upload-cities-title">City List</h2>
      {loading && <p>Loading...</p>}
      {error && <p>Error fetching cities</p>}
      {cities && (
        <div className="cities-list">
          {cities.docs.map((docSnapshot) => {
            const data = docSnapshot.data();
            return (
              <div key={docSnapshot.id} className="city-card">
                {data.imageUrl && (
                  <img
                    src={data.imageUrl}
                    alt={data.cityName}
                    className="city-card-img"
                  />
                )}
                <h3>{data.cityName}</h3>
                <p>Category: {data.category}</p>
                <p>Starting Price: {data.startingPrice}</p>
                <p>
                  {data.timestamp &&
                    new Date(data.timestamp.toDate()).toLocaleString()}
                </p>

                <button
                  className="small-btn"
                  onClick={() =>
                    handleEdit({
                      id: docSnapshot.id,
                      ...data
                    })
                  }
                >
                  Edit
                </button>
                <button
                  className="small-btn"
                  onClick={() =>
                    handleDelete(docSnapshot.id, data.imageUrl)
                  }
                >
                  Delete
                </button>
              </div>
            );
          })}
        </div>
      )}

      <ToastContainer />
    </div>
  );
};
