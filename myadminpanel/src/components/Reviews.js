import React, { useState, useEffect } from 'react';
import './Table.css';
import { API_ENDPOINTS, apiRequest } from '../config/api';

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiRequest(API_ENDPOINTS.reviews);
      console.log('Reviews data:', data);
      setReviews(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setError('Failed to fetch reviews. Check if Review model exists in your backend.');
      setReviews([]); // Set empty array to prevent crash
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await apiRequest(API_ENDPOINTS.review(id), { method: 'DELETE' });
        fetchReviews();
      } catch (error) {
        alert('Failed to delete review');
      }
    }
  };

  if (loading) return <div className="content-container"><p>Loading...</p></div>;
  if (error) return (
    <div className="content-container">
      <p className="error">{error}</p>
      <button onClick={fetchReviews} className="btn-primary">Retry</button>
    </div>
  );

  return (
    <div className="content-container">
      <div className="content-header">
        <h1>Reviews Management</h1>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Listing</th>
            <th>User</th>
            <th>Rating</th>
            <th>Comment</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reviews.length === 0 ? (
            <tr>
              <td colSpan="7" style={{ textAlign: 'center' }}>No reviews found</td>
            </tr>
          ) : (
            reviews.map((review) => (
              <tr key={review._id}>
                <td>{review._id}</td>
                <td>{review.listing?.title || 'N/A'}</td>
                <td>{review.author?.username || review.author?.name || 'N/A'}</td>
                <td>⭐ {review.rating}/5</td>
                <td className="comment-cell">{review.comment || review.body || review.text}</td>
                <td>{review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'N/A'}</td>
                <td>
                  <button className="btn-delete" onClick={() => handleDelete(review._id)}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Reviews;
