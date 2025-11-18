import React, { useState, useEffect } from 'react';
import './Table.css';
import { API_ENDPOINTS, apiRequest } from '../config/api';

const Listings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiRequest(API_ENDPOINTS.listings);
      setListings(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching listings:', error);
      setError('Failed to fetch listings. Make sure your backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      try {
        await apiRequest(API_ENDPOINTS.listing(id), { method: 'DELETE' });
        fetchListings();
      } catch (error) {
        alert('Failed to delete listing');
      }
    }
  };

  if (loading) return <div className="content-container"><p>Loading...</p></div>;
  if (error) return (
    <div className="content-container">
      <p className="error">{error}</p>
      <button onClick={fetchListings} className="btn-primary">Retry</button>
    </div>
  );

  return (
    <div className="content-container">
      <div className="content-header">
        <h1>Listings Management</h1>
        <button className="btn-primary">Add New Listing</button>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Location</th>
            <th>Price</th>
            <th>Owner</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {listings.length === 0 ? (
            <tr>
              <td colSpan="7" style={{ textAlign: 'center' }}>No listings found</td>
            </tr>
          ) : (
            listings.map((listing) => (
              <tr key={listing._id}>
                <td>{listing._id}</td>
                <td>{listing.title}</td>
                <td>{listing.location}</td>
                <td>${listing.price}</td>
                <td>{listing.owner?.username || listing.owner?.name || 'N/A'}</td>
                <td><span className="status active">Active</span></td>
                <td>
                  <button className="btn-edit">Edit</button>
                  <button className="btn-delete" onClick={() => handleDelete(listing._id)}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Listings;
