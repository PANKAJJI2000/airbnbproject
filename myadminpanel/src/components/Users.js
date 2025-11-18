import React, { useState, useEffect } from 'react';
import './Table.css';
import { API_ENDPOINTS, apiRequest } from '../config/api';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiRequest(API_ENDPOINTS.users);
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to fetch users. Make sure your backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await apiRequest(API_ENDPOINTS.user(id), { method: 'DELETE' });
        fetchUsers();
      } catch (error) {
        alert('Failed to delete user');
      }
    }
  };

  if (loading) return <div className="content-container"><p>Loading...</p></div>;
  if (error) return <div className="content-container"><p className="error">{error}</p></div>;

  return (
    <div className="content-container">
      <div className="content-header">
        <h1>Users Management</h1>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Joined Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan="7" style={{ textAlign: 'center' }}>No users found</td>
            </tr>
          ) : (
            users.map((user) => (
              <tr key={user._id}>
                <td>{user._id}</td>
                <td>{user.username || user.name}</td>
                <td>{user.email}</td>
                <td>{user.role || 'User'}</td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td><span className="status active">Active</span></td>
                <td>
                  <button className="btn-delete" onClick={() => handleDelete(user._id)}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Users;
