import React, { useState, useEffect } from 'react';
import styles from './AdminFormDataPage.module.css'; // We'll create this CSS file next

// Import Firebase Firestore functions and the db instance
import { textdb } from '../firebase'; // Adjust path if needed
import { collection, getDocs, query, orderBy } from "firebase/firestore";

const AdminFormDataPage = () => {
    const [formData, setFormData] = useState([]); // State to hold the fetched data
    const [isLoading, setIsLoading] = useState(true); // State for loading indicator
    const [error, setError] = useState(null); // State for error handling

    useEffect(() => {
        // Function to fetch data from Firestore
        const fetchData = async () => {
            setIsLoading(true);
            setError(null); // Clear previous errors
            try {
                // Reference to the collection
                const requestsCollectionRef = collection(textdb, "visaCallbackRequests");

                // Create a query to order by submission time (latest first)
                const q = query(requestsCollectionRef, orderBy("submittedAt", "desc"));

                // Fetch the documents based on the query
                const querySnapshot = await getDocs(q);

                // Map over the documents and format the data
                const data = querySnapshot.docs.map(doc => {
                    const docData = doc.data();
                    return {
                        id: doc.id, // Include the document ID
                        ...docData,
                        // Convert Firestore Timestamp to a readable date string
                        submittedAt: docData.submittedAt?.toDate() ? docData.submittedAt.toDate().toLocaleString() : 'N/A'
                    };
                });

                setFormData(data); // Update state with fetched data

            } catch (err) {
                console.error("Error fetching form data: ", err);
                setError("Failed to load form data. Please check the console or try again later.");
            } finally {
                setIsLoading(false); // Stop loading indicator
            }
        };

        fetchData(); // Call the fetch function when the component mounts

    }, []); // Empty dependency array means this effect runs only once on mount

    return (
        <div className={styles.adminPageContainer}>
            <h1 className={styles.pageTitle}>Air Charter Callback Requests</h1>

            {isLoading && <p className={styles.loadingMessage}>Loading data...</p>}

            {error && <p className={styles.errorMessage}>{error}</p>}

            {!isLoading && !error && (
                <>
                    {formData.length === 0 ? (
                        <p className={styles.noDataMessage}>No callback requests found.</p>
                    ) : (
                        <div className={styles.tableContainer}>
                            <table className={styles.formDataTable} aria-label="Visa Callback Requests">
                                <thead>
                                    <tr>
                                        <th>Submitted At</th>
                                        <th>Full Name</th>
                                        <th>Email Address</th>
                                        <th>Mobile Number</th>
                                        <th>Source</th> {/* Optional: If you added source */}
                                        {/* Add more headers if you store more data */}
                                    </tr>
                                </thead>
                                <tbody>
                                    {formData.map((request) => (
                                        <tr key={request.id}>
                                            <td>{request.submittedAt}</td>
                                            <td>{request.fullName}</td>
                                            <td>{request.email}</td>
                                            <td>{request.mobileNumber}</td>
                                            <td>{request.source || 'N/A'}</td> {/* Handle optional source */}
                                            {/* Add more data cells if needed */}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AdminFormDataPage;