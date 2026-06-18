import React, { useEffect, useRef, useState } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { storage, textdb } from '../firebase';
import { doc, setDoc, collection, getDoc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import './UploadPackeges.css';
import {
  FaPlane,
  FaCcVisa,
  FaHotel,
  FaBus,
  FaUtensils,
  FaUserTie,
  FaBinoculars,
  FaExchangeAlt,
} from 'react-icons/fa';

// Helper function to generate slug
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// Define the available service options and store the icon as a string key.
const serviceOptions = [
  { name: "FLIGHTS", icon: "FaPlane" },
  { name: "VISA", icon: "FaCcVisa" },
  { name: "HOTELS", icon: "FaHotel" },
  { name: "TRANSPORT", icon: "FaBus" },
  { name: "MEALS", icon: "FaUtensils" },
  { name: "GUIDE", icon: "FaUserTie" },
  { name: "SIGHTSEEING", icon: "FaBinoculars" },
  { name: "TRANSFERS", icon: "FaExchangeAlt" },
];

// Map icon string keys to the actual React Icon components.
const iconMapping = {
  FaPlane,
  FaCcVisa,
  FaHotel,
  FaBus,
  FaUtensils,
  FaUserTie,
  FaBinoculars,
  FaExchangeAlt,
};

// A simple Carousel component for showing images in the service card
const Carousel = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  if (!images || images.length === 0) return null;

  const prev = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    );
  };

  const next = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    );
  };

  return (
    <div className="carousel-container">
      <button onClick={prev} className="carousel-button prev">‹</button>
      <img
        src={images[currentIndex]}
        alt={`Slide ${currentIndex + 1}`}
        className="mytrips-carousel-image"
      />
      <button onClick={next} className="carousel-button next">›</button>
    </div>
  );
};

export const UploadPackages = () => {
  // Refs & Quill editor for main content
  const quillRef = useRef(null);
  const [quillInstance, setQuillInstance] = useState(null);

  // Basic fields
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [p1, setP1] = useState('');
  const [price, setPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');

  // New additional fields
  const [durationNights, setDurationNights] = useState(''); // New: Duration in nights
  const [withFlight, setWithFlight] = useState('Without Flight'); // New: Dropdown option
  const [isPremium, setIsPremium] = useState('No'); // New: Premium option

  // Images and Icon
  const [images, setImages] = useState([]);
  const [iconImage, setIconImage] = useState(null);

  // Services
  const [selectedServices, setSelectedServices] = useState([]);

  // Travel details
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [isOffer, setIsOffer] = useState('No');
  const [cruise, setCruise] = useState('No');
  const [groupTour, setGroupTour] = useState('No');
  const [travelDuration, setTravelDuration] = useState(''); // e.g., "3d/4n"
  const [departureDate, setDepartureDate] = useState('');

  // New input options
  const [departureLocation, setDepartureLocation] = useState('');
  const [arrivalLocation, setArrivalLocation] = useState('');
  const [tripType, setTripType] = useState('One Way'); // Options: One Way, Round Trip
  const [travelClass, setTravelClass] = useState('Economy'); // Options: Economy, Business

  // New field: Travel Hilight (multiple text entries)
  const [travelHilight, setTravelHilight] = useState([]);
  const [travelHilightText, setTravelHilightText] = useState('');

  // New rich text fields for itineraries, policies, summaries
  const itineraryQuillRef = useRef(null);
  const [itineraryInstance, setItineraryInstance] = useState(null);
  const [itineraryItems, setItineraryItems] = useState([]);
  const [itineraryDay, setItineraryDay] = useState('');
  const [itineraryTime, setItineraryTime] = useState('');

  const policiesQuillRef = useRef(null);
  const [policiesInstance, setPoliciesInstance] = useState(null);
  const [policiesItems, setPoliciesItems] = useState([]);

  const summariesQuillRef = useRef(null);
  const [summariesInstance, setSummariesInstance] = useState(null);
  const [summariesItems, setSummariesItems] = useState([]);

  // Submission and edit states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editTravelpackageId, setEditTravelpackageId] = useState(null);

  // Image previews
  const [mainImagePreviews, setMainImagePreviews] = useState([]);
  const [iconImagePreview, setIconImagePreview] = useState(null);

  // Firestore collections
  const [travelpackages, tpLoading, tpError] = useCollection(
    collection(textdb, 'Travelpackage')
  );
  const [categoriesSnapshot, catLoading, catError] = useCollection(
    collection(textdb, 'TravelCategory')
  );

  // Compute available sub-categories if a travel category is chosen.
  const subCategories = selectedCategory
    ? (categoriesSnapshot?.docs
        .filter((doc) => doc.data().type === selectedCategory)
        .map((doc) => doc.data().name) || [])
    : [];

  // Initialize main Quill editor for Content
  useEffect(() => {
    if (quillRef.current && !quillInstance) {
      const quill = new Quill(quillRef.current, {
        theme: 'snow',
        modules: {
          toolbar: [
            [{ header: [1, 2, false] }],
            ['bold', 'italic', 'underline'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['link', 'image'],
            ['clean'],
          ],
        },
      });
      quill.on('text-change', () => {
        setContent(quill.root.innerHTML);
      });
      setQuillInstance(quill);
    }
  }, [quillInstance]);

  // Initialize Quill for Itinerary addition
  useEffect(() => {
    if (itineraryQuillRef.current && !itineraryInstance) {
      const quill = new Quill(itineraryQuillRef.current, {
        theme: 'snow',
        placeholder: 'Enter itinerary details...',
        modules: {
          toolbar: [
            [{ header: [1, 2, false] }],
            ['bold', 'italic', 'underline'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['link', 'image'],
            ['clean'],
          ],
        },
      });
      setItineraryInstance(quill);
    }
  }, [itineraryInstance]);

  // Initialize Quill for Policies
  useEffect(() => {
    if (policiesQuillRef.current && !policiesInstance) {
      const quill = new Quill(policiesQuillRef.current, {
        theme: 'snow',
        placeholder: 'Enter a policy...',
        modules: {
          toolbar: [
            [{ header: [1, 2, false] }],
            ['bold', 'italic', 'underline'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['link', 'image'],
            ['clean'],
          ],
        },
      });
      setPoliciesInstance(quill);
    }
  }, [policiesInstance]);

  // Initialize Quill for Summaries
  useEffect(() => {
    if (summariesQuillRef.current && !summariesInstance) {
      const quill = new Quill(summariesQuillRef.current, {
        theme: 'snow',
        placeholder: 'Enter a summary...',
        modules: {
          toolbar: [
            [{ header: [1, 2, false] }],
            ['bold', 'italic', 'underline'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['link', 'image'],
            ['clean'],
          ],
        },
      });
      setSummariesInstance(quill);
    }
  }, [summariesInstance]);

  // Main images preview
  useEffect(() => {
    if (images && images.length > 0) {
      const urls = images.map((file) => URL.createObjectURL(file));
      setMainImagePreviews(urls);
      return () => {
        urls.forEach(url => URL.revokeObjectURL(url));
      };
    } else {
      setMainImagePreviews([]);
    }
  }, [images]);

  // Icon image preview
  useEffect(() => {
    if (iconImage) {
      const url = URL.createObjectURL(iconImage);
      setIconImagePreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setIconImagePreview(null);
    }
  }, [iconImage]);

  // Restore saved form data from local storage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('uploadPackageData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setTitle(data.title || '');
      setP1(data.p1 || '');
      setPrice(data.price || '');
      setOfferPrice(data.offerPrice || '');
      setTravelDuration(data.travelDuration || '');
      setDepartureDate(data.departureDate || '');
      setDepartureLocation(data.departureLocation || '');
      setArrivalLocation(data.arrivalLocation || '');
      setTripType(data.tripType || 'One Way');
      setTravelClass(data.travelClass || 'Economy');
      setSelectedCategory(data.selectedCategory || '');
      setSelectedSubCategory(data.selectedSubCategory || '');
      setIsOffer(data.isOffer || 'No');
      setCruise(data.cruise || 'No');
      setGroupTour(data.groupTour || 'No');
      setTravelHilight(data.travelHilight || []);
      setItineraryItems(data.itineraryItems || []);
      setPoliciesItems(data.policiesItems || []);
      setSummariesItems(data.summariesItems || []);
      // Restore new fields
      setDurationNights(data.durationNights || '');
      setWithFlight(data.withFlight || 'Without Flight');
      setIsPremium(data.isPremium || 'No');
    }
  }, []);

  // Save form data to local storage whenever key fields change
  useEffect(() => {
    const formData = {
      title,
      p1,
      price,
      offerPrice,
      travelDuration,
      departureDate,
      departureLocation,
      arrivalLocation,
      tripType,
      travelClass,
      selectedCategory,
      selectedSubCategory,
      isOffer,
      cruise,
      groupTour,
      travelHilight,
      itineraryItems,
      policiesItems,
      summariesItems,
      // Save new fields
      durationNights,
      withFlight,
      isPremium,
    };
    localStorage.setItem('uploadPackageData', JSON.stringify(formData));
  }, [
    title,
    p1,
    price,
    offerPrice,
    travelDuration,
    departureDate,
    departureLocation,
    arrivalLocation,
    tripType,
    travelClass,
    selectedCategory,
    selectedSubCategory,
    isOffer,
    cruise,
    groupTour,
    travelHilight,
    itineraryItems,
    policiesItems,
    summariesItems,
    durationNights,
    withFlight,
    isPremium,
  ]);

  // Warn user on page unload if there are unsaved changes
  useEffect(() => {
    const unsaved =
      title ||
      p1 ||
      price ||
      offerPrice ||
      travelDuration ||
      departureDate ||
      departureLocation ||
      arrivalLocation ||
      travelHilight.length > 0 ||
      itineraryItems.length > 0 ||
      policiesItems.length > 0 ||
      summariesItems.length > 0;
    const handleBeforeUnload = (e) => {
      if (unsaved) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () =>
      window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [
    title,
    p1,
    price,
    offerPrice,
    travelDuration,
    departureDate,
    departureLocation,
    arrivalLocation,
    travelHilight,
    itineraryItems,
    policiesItems,
    summariesItems,
  ]);

  // Handle image selection
  const handleImageChange = (e) => {
    if (e.target.files.length > 0) {
      setImages(Array.from(e.target.files));
    }
  };

  const handleIconImageChange = (e) => {
    if (e.target.files.length > 0) {
      setIconImage(e.target.files[0]);
    }
  };

  // Handle checkbox toggle for additional services
  const handleServiceToggle = (service) => {
    setSelectedServices((prev) => {
      const exists = prev.find((s) => s.name === service.name);
      if (exists) {
        return prev.filter((s) => s.name !== service.name);
      } else {
        return [...prev, service];
      }
    });
  };

  // Add itinerary item using the itinerary Quill editor and new day/time fields
  const addItineraryItem = () => {
    if (itineraryInstance) {
      const itemContent = itineraryInstance.root.innerHTML;
      if (
        itineraryDay.trim() === '' ||
        itineraryTime.trim() === '' ||
        !itemContent ||
        itemContent === '<p><br></p>'
      ) {
        toast.error('Please enter day, time, and itinerary details.');
        return;
      }
      const newItem = {
        day: itineraryDay,
        time: itineraryTime,
        content: itemContent,
      };
      setItineraryItems((prev) => [...prev, newItem]);
      // Clear inputs and editor
      setItineraryDay('');
      setItineraryTime('');
      itineraryInstance.setContents([]);
    }
  };

  // Remove itinerary item by index
  const removeItineraryItem = (index) => {
    setItineraryItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Add travel hilight item
  const addTravelHilight = () => {
    if (travelHilightText.trim() === '') {
      toast.error('Please enter a travel hilight.');
      return;
    }
    setTravelHilight((prev) => [...prev, travelHilightText.trim()]);
    setTravelHilightText('');
  };

  // Remove travel hilight by index
  const removeTravelHilight = (index) => {
    setTravelHilight((prev) => prev.filter((_, i) => i !== index));
  };

  // Add policy item from policiesQuill editor
  const addPolicyItem = () => {
    if (policiesInstance) {
      const policyContent = policiesInstance.root.innerHTML;
      if (!policyContent || policyContent === '<p><br></p>') {
        toast.error('Please enter a policy.');
        return;
      }
      setPoliciesItems((prev) => [...prev, policyContent]);
      policiesInstance.setContents([]);
    }
  };

  // Remove policy item by index
  const removePolicyItem = (index) => {
    setPoliciesItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Add summary item from summariesQuill editor
  const addSummaryItem = () => {
    if (summariesInstance) {
      const summaryContent = summariesInstance.root.innerHTML;
      if (!summaryContent || summaryContent === '<p><br></p>') {
        toast.error('Please enter a summary.');
        return;
      }
      setSummariesItems((prev) => [...prev, summaryContent]);
      summariesInstance.setContents([]);
    }
  };

  // Remove summary item by index
  const removeSummaryItem = (index) => {
    setSummariesItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    // Check required fields (include new fields)
    if (
      !title ||
      !price ||
      !offerPrice ||
      ((!images || images.length === 0) && !editTravelpackageId) ||
      (!iconImage && !editTravelpackageId) ||
      !selectedCategory ||
      !travelDuration ||
      !departureDate ||
      !durationNights || // New required field
      !withFlight         // New required field
    ) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    toast.info('Processing...', { autoClose: 3000 });
    try {
      let imageUrls = [];
      let iconImageUrl = "";

      // Upload main images if provided
      if (images && images.length > 0) {
        imageUrls = await Promise.all(
          images.map(async (file) => {
            const imageRef = ref(storage, `Service_images/${file.name}-${Date.now()}`);
            await uploadBytes(imageRef, file);
            return await getDownloadURL(imageRef);
          })
        );
      }

      // Upload icon image if provided
      if (iconImage) {
        const iconImageRef = ref(storage, `Service_icons/${iconImage.name}-${Date.now()}`);
        await uploadBytes(iconImageRef, iconImage);
        iconImageUrl = await getDownloadURL(iconImageRef);
      }

      const timestamp = new Date();
      const slug = generateSlug(title);
      const serviceRef = editTravelpackageId
        ? doc(textdb, 'Travelpackage', editTravelpackageId)
        : doc(collection(textdb, 'Travelpackage'));

      // When editing, retain old images if new ones aren’t provided.
      if (editTravelpackageId) {
        const currentDoc = await getDoc(serviceRef);
        const currentData = currentDoc.exists() ? currentDoc.data() : {};
        if (!images || images.length === 0) imageUrls = currentData.images;
        if (!iconImage) iconImageUrl = currentData.iconImageUrl;
      }

      await setDoc(serviceRef, {
        title,
        slug,
        content,
        p1,
        price,
        offerPrice,
        images: imageUrls, // array of image URLs
        iconImageUrl,
        timestamp,
        category: selectedCategory,
        subCategory: selectedSubCategory,
        isOffer,
        cruise,
        groupTour,
        travelDuration,
        departureDate,
        departureLocation,
        arrivalLocation,
        tripType,
        travelClass,
        services: selectedServices,
        itineraries: itineraryItems,
        travelHilight,
        policies: policiesItems,
        summaries: summariesItems,
        // New fields added here:
        durationNights,
        withFlight,
        isPremium,
      });

      toast.success(
        editTravelpackageId ? 'Service updated successfully!' : 'Service uploaded successfully!'
      );

      // Reset fields and clear local storage
      setTitle('');
      setContent('');
      setP1('');
      setPrice('');
      setOfferPrice('');
      setImages([]);
      setIconImage(null);
      setEditTravelpackageId(null);
      setSelectedCategory('');
      setSelectedSubCategory('');
      setIsOffer('No');
      setCruise('No');
      setGroupTour('No');
      setTravelDuration('');
      setDepartureDate('');
      setDepartureLocation('');
      setArrivalLocation('');
      setTripType('One Way');
      setTravelClass('Economy');
      setSelectedServices([]);
      setTravelHilight([]);
      setItineraryItems([]);
      setPoliciesItems([]);
      setSummariesItems([]);
      // Reset new fields
      setDurationNights('');
      setWithFlight('Without Flight');
      setIsPremium('No');
      if (quillInstance) quillInstance.setContents([]);
      if (policiesInstance) policiesInstance.setContents([]);
      if (summariesInstance) summariesInstance.setContents([]);
      localStorage.removeItem('uploadPackageData');
    } catch (error) {
      console.error('Error processing Service:', error);
      toast.error('Error processing Service');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (service) => {
    setTitle(service.title);
    setP1(service.p1);
    setPrice(service.price);
    setOfferPrice(service.offerPrice);
    setEditTravelpackageId(service.id);
    setContent(service.content);
    setSelectedCategory(service.category || '');
    setSelectedSubCategory(service.subCategory || '');
    setIsOffer(service.isOffer || 'No');
    setCruise(service.cruise || 'No');
    setGroupTour(service.groupTour || 'No');
    setTravelDuration(service.travelDuration || '');
    setDepartureDate(service.departureDate || '');
    setDepartureLocation(service.departureLocation || '');
    setArrivalLocation(service.arrivalLocation || '');
    setTripType(service.tripType || 'One Way');
    setTravelClass(service.travelClass || 'Economy');
    setSelectedServices(service.services || []);
    setTravelHilight(service.travelHilight || []);
    setItineraryItems(service.itineraries || []);
    setPoliciesItems(Array.isArray(service.policies) ? service.policies : [service.policies || ""]);
    setSummariesItems(Array.isArray(service.summaries) ? service.summaries : [service.summaries || ""]);
    // New fields restoration
    setDurationNights(service.durationNights || '');
    setWithFlight(service.withFlight || 'Without Flight');
    setIsPremium(service.isPremium || 'No');
    if (quillInstance) {
      quillInstance.root.innerHTML = service.content;
    }
  };

  // Delete Service and its images
  const handleDelete = async (serviceId, imagesArray, iconImageUrl) => {
    try {
      const serviceRef = doc(textdb, 'Travelpackage', serviceId);
      await deleteDoc(serviceRef);
      if (imagesArray && imagesArray.length > 0) {
        for (let imgUrl of imagesArray) {
          const imagePath = decodeURIComponent(
            imgUrl.split('/o/')[1].split('?')[0]
          );
          const imageRef = ref(storage, imagePath);
          await deleteObject(imageRef);
        }
      }
      if (iconImageUrl) {
        const iconImagePath = decodeURIComponent(
          iconImageUrl.split('/o/')[1].split('?')[0]
        );
        const iconImageRef = ref(storage, iconImagePath);
        await deleteObject(iconImageRef);
      }
      toast.success('Service deleted successfully!');
    } catch (error) {
      console.error('Error deleting Service:', error);
      toast.error('Error deleting Service');
    }
  };

  return (
    <div className="mytrips-upload-container">
      <div className="mytrips-form">
        <h2 className="mytrips-form__title">
          {editTravelpackageId ? 'Edit Service' : 'Upload Service'}
        </h2>

        {/* Row 1: Title & Description */}
        <div className="mytrips-row">
          <div className="mytrips-field-half">
            <label className="mytrips-label">Title:</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mytrips-input"
              placeholder="Enter title"
            />
          </div>
          <div className="mytrips-field-half">
            <label className="mytrips-label">Description:</label>
            <input
              type="text"
              value={p1}
              onChange={(e) => setP1(e.target.value)}
              className="mytrips-input"
              placeholder="Enter description"
            />
          </div>
        </div>

        {/* Row 2: Price, Offer Price, Travel Duration, Departure Date */}
        <div className="mytrips-row">
          <div className="mytrips-field">
            <label className="mytrips-label">Price:</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mytrips-input"
              placeholder="Enter price"
            />
          </div>
          <div className="mytrips-field">
            <label className="mytrips-label">Offer Price:</label>
            <input
              type="number"
              value={offerPrice}
              onChange={(e) => setOfferPrice(e.target.value)}
              className="mytrips-input"
              placeholder="Enter offer price"
            />
          </div>
          <div className="mytrips-field">
            <label className="mytrips-label">Travel Duration (e.g., 3d/4n):</label>
            <input
              type="text"
              value={travelDuration}
              onChange={(e) => setTravelDuration(e.target.value)}
              className="mytrips-input"
              placeholder="Enter travel duration"
            />
          </div>
          <div className="mytrips-field">
            <label className="mytrips-label">Departure Date:</label>
            <input
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className="mytrips-input"
            />
          </div>
        </div>

        {/* NEW Row 3: Duration (Nights), With Flight, Is Premium */}
        <div className="mytrips-row">
          <div className="mytrips-field">
            <label className="mytrips-label">Duration (Nights):</label>
            <input
              type="number"
              value={durationNights}
              onChange={(e) => setDurationNights(e.target.value)}
              className="mytrips-input"
              placeholder="Enter number of nights"
            />
          </div>
          <div className="mytrips-field">
            <label className="mytrips-label">With Flight:</label>
            <select
              value={withFlight}
              onChange={(e) => setWithFlight(e.target.value)}
              className="mytrips-input"
            >
              <option value="With Flight">With Flight</option>
              <option value="Without Flight">Without Flight</option>
            </select>
          </div>
          <div className="mytrips-field">
            <label className="mytrips-label">Is Premium:</label>
            <select
              value={isPremium}
              onChange={(e) => setIsPremium(e.target.value)}
              className="mytrips-input"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>
        </div>

        {/* Row 4: Departure/Arrival Locations, Trip Type, and Travel Class */}
        <div className="mytrips-row">
          <div className="mytrips-field">
            <label className="mytrips-label">Trip Type:</label>
            <select
              value={tripType}
              onChange={(e) => setTripType(e.target.value)}
              className="mytrips-input"
            >
              <option value="One Way">One Way</option>
              <option value="Round Trip">Round Trip</option>
            </select>
          </div>
          <div className="mytrips-field">
            <label className="mytrips-label">Class of Travel:</label>
            <select
              value={travelClass}
              onChange={(e) => setTravelClass(e.target.value)}
              className="mytrips-input"
            >
              <option value="Economy">Economy</option>
              <option value="Business">Business</option>
            </select>
          </div>
        </div>

        {/* Row 5: Offer, Cruise, Group Tour */}
        <div className="mytrips-row">
          <div className="mytrips-field">
            <label className="mytrips-label">Is there an Offer?</label>
            <select
              value={isOffer}
              onChange={(e) => setIsOffer(e.target.value)}
              className="mytrips-input"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>
          <div className="mytrips-field">
            <label className="mytrips-label">Cruise:</label>
            <select
              value={cruise}
              onChange={(e) => setCruise(e.target.value)}
              className="mytrips-input"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>
          <div className="mytrips-field">
            <label className="mytrips-label">Group Tour:</label>
            <select
              value={groupTour}
              onChange={(e) => setGroupTour(e.target.value)}
              className="mytrips-input"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>
        </div>

        {/* Row 6: Travel Category */}
        <div className="mytrips-row">
          <div className="mytrips-field">
            <label className="mytrips-label">Travel Category:</label>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setSelectedSubCategory('');
              }}
              className="mytrips-input"
            >
              <option value="">Select Category</option>
              <option value="indiaTour">India Tour</option>
              <option value="visaFree">Visa-free Destination</option>
              <option value="international">International Destinations</option>
            </select>
            {selectedCategory && (
              <select
                value={selectedSubCategory}
                onChange={(e) => setSelectedSubCategory(e.target.value)}
                className="mytrips-input"
                style={{ marginTop: '8px' }}
              >
                <option value="">Select Sub Category</option>
                {subCategories.map((subCat, index) => (
                  <option key={index} value={subCat}>
                    {subCat}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* New Travel Hilight Section */}
        <div className="mytrips-field">
          <label className="mytrips-label">Travel Hilight (e.g., 4 Star Hotel):</label>
          <div className="travel-hilight-inputs">
            <input
              type="text"
              placeholder="Enter travel hilight"
              value={travelHilightText}
              onChange={(e) => setTravelHilightText(e.target.value)}
              className="mytrips-input"
            />
            <button className="mytrips-button-small" onClick={addTravelHilight}>
              Add Hilight
            </button>
          </div>
          {travelHilight.length > 0 && (
            <div className="upload-package-prevew-data">
              {travelHilight.map((item, idx) => (
                <div key={idx} className="travel-hilight-item">
                  <p>{item}</p>
                  <button
                    className="mytrips-button-small"
                    onClick={() => removeTravelHilight(idx)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Additional Services Checkboxes */}
        <div className="mytrips-row">
          <div className="mytrips-field-full">
            <label className="mytrips-label">Additional Services:</label>
            <div className="mytrips-checkbox-group">
              {serviceOptions.map((service) => {
                const IconComponent = iconMapping[service.icon];
                return (
                  <label key={service.name} className="mytrips-checkbox-label">
                    <input
                      type="checkbox"
                      checked={!!selectedServices.find((s) => s.name === service.name)}
                      onChange={() => handleServiceToggle(service)}
                    />
                    <IconComponent className="mytrips-checkbox-icon" />
                    {service.name}
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Images & Icon Image */}
        <div className="mytrips-row">
          <div className="mytrips-field-half">
            <label className="mytrips-label">Main Images (select multiple):</label>
            <div className="mytrips-file-input-wrapper">
              <input
                type="file"
                multiple
                onChange={handleImageChange}
                className="mytrips-input-file"
                id="main-images-input"
              />
              <label htmlFor="main-images-input" className="mytrips-file-input-label">
                {images.length > 0 ? `${images.length} file(s) selected` : 'Choose Files'}
              </label>
            </div>
            {mainImagePreviews && mainImagePreviews.length > 0 && (
              <div className="main-image-previews">
                {mainImagePreviews.map((url, idx) => (
                  <img key={idx} src={url} alt={`Main Preview ${idx + 1}`} className="mytrips-image-preview" />
                ))}
              </div>
            )}
          </div>
          <div className="mytrips-field-half">
            <label className="mytrips-label">Icon Image:</label>
            <div className="mytrips-file-input-wrapper">
              <input
                type="file"
                onChange={handleIconImageChange}
                className="mytrips-input-file"
                id="icon-image-input"
              />
              <label htmlFor="icon-image-input" className="mytrips-file-input-label">
                {iconImage ? iconImage.name : 'Choose File'}
              </label>
            </div>
            {iconImagePreview && (
              <img
                src={iconImagePreview}
                alt="Icon Preview"
                className="mytrips-image-preview"
              />
            )}
          </div>
        </div>

        {/* Itineraries Section */}
        <div className="mytrips-field">
          <label className="mytrips-label">Itineraries:</label>
          <div className="itinerary-inputs">
            <input
              type="text"
              placeholder="Day (e.g., Day 1)"
              value={itineraryDay}
              onChange={(e) => setItineraryDay(e.target.value)}
              className="mytrips-input"
            />
            <input
              type="text"
              placeholder="Time (e.g., 9:00 AM)"
              value={itineraryTime}
              onChange={(e) => setItineraryTime(e.target.value)}
              className="mytrips-input"
            />
          </div>
          <div ref={itineraryQuillRef} className="mytrips-editor" />
          <button className="mytrips-button-small" onClick={addItineraryItem}>
            Add Itinerary
          </button>
          {itineraryItems.length > 0 && (
            <div className="upload-package-prevew-data">
              {itineraryItems.map((item, idx) => (
                <div key={idx} className="itinerary-item">
                  <p>
                    <strong>{item.day}</strong> at <em>{item.time}</em>
                  </p>
                  <div dangerouslySetInnerHTML={{ __html: item.content }} />
                  <button
                    className="mytrips-button-small"
                    onClick={() => removeItineraryItem(idx)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Policies Section */}
        <div className="mytrips-field">
          <label className="mytrips-label">Policies:</label>
          <div ref={policiesQuillRef} className="mytrips-editor" />
          <button className="mytrips-button-small" onClick={addPolicyItem}>
            Add Policy
          </button>
          {Array.isArray(policiesItems) && policiesItems.map((item, idx) => (
            <div key={idx} className="policy-item">
              <div dangerouslySetInnerHTML={{ __html: item }} />
              <button
                className="mytrips-button-small"
                onClick={() => removePolicyItem(idx)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {/* Summaries Section */}
        <div className="mytrips-field">
          <label className="mytrips-label">Summaries:</label>
          <div ref={summariesQuillRef} className="mytrips-editor" />
          <button className="mytrips-button-small" onClick={addSummaryItem}>
            Add Summary
          </button>
          {Array.isArray(summariesItems) && summariesItems.map((item, idx) => (
            <div key={idx} className="summary-item">
              <div dangerouslySetInnerHTML={{ __html: item }} />
              <button
                className="mytrips-button-small"
                onClick={() => removeSummaryItem(idx)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <button 
          className="mytrips-button" 
          onClick={handleUpload}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : (editTravelpackageId ? 'Update' : 'Upload')}
        </button>
      </div>

      <hr className="mytrips-divider" />

      <h2 className="mytrips-list-title">Service List</h2>
      {tpLoading && <p className="mytrips-loading">Loading...</p>}
      {tpError && <p className="mytrips-error">Error fetching Travelpackage</p>}
      {travelpackages && (
        <div className="mytrips-service-list">
          {travelpackages.docs.map((service) => {
            const data = service.data();
            const carouselImages = [];
            if (data.iconImageUrl) carouselImages.push(data.iconImageUrl);
            if (data.images && data.images.length > 0) carouselImages.push(...data.images);
            return (
              <div key={service.id} className="mytrips-service-card">
                <Carousel images={carouselImages} />
                <p className="mytrips-service-time">
                  {data.timestamp &&
                    new Date(data.timestamp.toDate()).toLocaleString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                </p>
                <h3 className="mytrips-service-title">{data.title}</h3>
                <p className="mytrips-service-price">Price: {data.price}</p>
                <p className="mytrips-service-desc">Duration: {data.travelDuration}</p>
                <p className="mytrips-service-desc">Departure: {data.departureDate}</p>
                <button
                  className="mytrips-button-small"
                  onClick={() => handleEdit({ id: service.id, ...data })}
                >
                  Edit
                </button>
                <button
                  className="mytrips-button-small"
                  onClick={() =>
                    handleDelete(service.id, data.images, data.iconImageUrl)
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
