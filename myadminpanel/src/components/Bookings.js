import React, { useState, useEffect } from 'react';
import './Table.css';
import { API_ENDPOINTS, apiRequest } from '../config/api';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiRequest(API_ENDPOINTS.bookings);
      setBookings(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError('Failed to fetch bookings. Backend may not have booking routes configured.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await apiRequest(API_ENDPOINTS.booking(id), {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      fetchBookings();
    } catch (error) {
      alert('Failed to update booking status');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this booking?')) {
      try {
        await apiRequest(API_ENDPOINTS.booking(id), { method: 'DELETE' });
        fetchBookings();
      } catch (error) {
        alert('Failed to delete booking');
      }
    }
  };

  if (loading) return <div className="content-container"><p>Loading...</p></div>;
  if (error) return (
    <div className="content-container">
      <p className="error">{error}</p>
      <button onClick={fetchBookings} className="btn-primary">Retry</button>
      <p style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
        Note: If bookings model doesn't exist in your backend, you'll see this error.
      </p>
    </div>
  );

  return (
    <div className="content-container">
      <div className="content-header">
        <h1>Bookings Management</h1>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Listing</th>
            <th>Guest</th>
            <th>Check-in</th>
            <th>Check-out</th>
            <th>Total Price</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.length === 0 ? (
            <tr>
              <td colSpan="8" style={{ textAlign: 'center' }}>No bookings found</td>
            </tr>
          ) : (
            bookings.map((booking) => (
              <tr key={booking._id}>
                <td>{booking._id}</td>
                <td>{booking.listing?.title || 'N/A'}</td>
                <td>{booking.user?.username || booking.user?.name || 'N/A'}</td>
                <td>{new Date(booking.checkIn || booking.startDate).toLocaleDateString()}</td>
                <td>{new Date(booking.checkOut || booking.endDate).toLocaleDateString()}</td>
                <td>${booking.totalPrice || booking.price}</td>
                <td>
                  <select 
                    value={booking.status || 'pending'} 
                    onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                    className={`status-select ${booking.status || 'pending'}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="completed">Completed</option>
                  </select>
                </td>
                <td>
                  <button className="btn-delete" onClick={() => handleDelete(booking._id)}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Bookings;
