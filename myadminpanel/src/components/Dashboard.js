import React, { useState, useEffect, useCallback } from 'react';
import './Dashboard.css';
import { API_ENDPOINTS, apiRequest } from '../config/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalListings: 0,
    totalUsers: 0,
    totalReviews: 0,
    totalBookings: 0,
    activeListings: 0,
    pendingBookings: 0,
    averageRating: 0,
    revenue: 0,
  });
  const [chartData, setChartData] = useState({
    bookingsTrend: null,
    listingsByType: null,
    reviewsDistribution: null,
    recentActivity: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const prepareChartData = useCallback((listings, bookings, reviews) => {
    // Bookings trend (last 6 months)
    const bookingsTrend = generateBookingsTrend(bookings);
    
    // Listings by type
    const listingsByType = generateListingsByType(listings);
    
    // Reviews distribution
    const reviewsDistribution = generateReviewsDistribution(reviews);

    // Recent activity
    const recentActivity = generateRecentActivity(bookings, reviews);

    setChartData({
      bookingsTrend,
      listingsByType,
      reviewsDistribution,
      recentActivity,
    });
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all data in parallel with individual error handling
      const results = await Promise.allSettled([
        apiRequest(API_ENDPOINTS.listings),
        apiRequest(API_ENDPOINTS.users),
        apiRequest(API_ENDPOINTS.reviews),
        apiRequest(API_ENDPOINTS.bookings),
      ]);

      const [listings, users, reviews, bookings] = results.map(result => 
        result.status === 'fulfilled' ? result.value : []
      );

      // Calculate stats
      const activeListings = Array.isArray(listings) 
        ? listings.filter(l => l.status === 'active' || !l.status).length 
        : 0;
      
      const pendingBookings = Array.isArray(bookings)
        ? bookings.filter(b => b.status === 'pending').length
        : 0;

      const avgRating = Array.isArray(reviews) && reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
        : 0;

      const totalRevenue = Array.isArray(bookings)
        ? bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0)
        : 0;

      setStats({
        totalListings: Array.isArray(listings) ? listings.length : 0,
        totalUsers: Array.isArray(users) ? users.length : 0,
        totalReviews: Array.isArray(reviews) ? reviews.length : 0,
        totalBookings: Array.isArray(bookings) ? bookings.length : 0,
        activeListings,
        pendingBookings,
        averageRating: avgRating,
        revenue: totalRevenue,
      });

      // Prepare chart data
      prepareChartData(listings, bookings, reviews);

      // Check if any requests failed
      const failedRequests = results.filter(r => r.status === 'rejected');
      if (failedRequests.length > 0) {
        console.warn('Some requests failed:', failedRequests);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      setError('Failed to fetch dashboard stats. Make sure your backend is running at ' + 
        (process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080'));
    } finally {
      setLoading(false);
    }
  }, [prepareChartData]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const generateBookingsTrend = (bookings) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const bookingCounts = new Array(6).fill(0);
    
    if (Array.isArray(bookings)) {
      bookings.forEach(booking => {
        if (booking.createdAt) {
          const monthIndex = new Date(booking.createdAt).getMonth();
          if (monthIndex >= 0 && monthIndex < 6) {
            bookingCounts[monthIndex]++;
          }
        }
      });
    }

    return {
      labels: months,
      datasets: [{
        label: 'Bookings',
        data: bookingCounts,
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        tension: 0.4,
      }],
    };
  };

  const generateListingsByType = (listings) => {
    const types = {};
    
    if (Array.isArray(listings)) {
      listings.forEach(listing => {
        const type = listing.propertyType || 'Other';
        types[type] = (types[type] || 0) + 1;
      });
    }

    return {
      labels: Object.keys(types).length > 0 ? Object.keys(types) : ['No Data'],
      datasets: [{
        label: 'Listings by Type',
        data: Object.keys(types).length > 0 ? Object.values(types) : [1],
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 206, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)',
        ],
      }],
    };
  };

  const generateReviewsDistribution = (reviews) => {
    const ratings = [0, 0, 0, 0, 0];
    
    if (Array.isArray(reviews)) {
      reviews.forEach(review => {
        const rating = Math.floor(review.rating || 0);
        if (rating >= 1 && rating <= 5) {
          ratings[rating - 1]++;
        }
      });
    }

    return {
      labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
      datasets: [{
        label: 'Reviews',
        data: ratings,
        backgroundColor: 'rgba(75, 192, 192, 0.8)',
      }],
    };
  };

  const generateRecentActivity = (bookings, reviews) => {
    const activities = [];
    
    if (Array.isArray(bookings)) {
      bookings.slice(-5).forEach(booking => {
        activities.push({
          type: 'booking',
          message: `New booking for ${booking.listingId || 'listing'}`,
          time: booking.createdAt || new Date().toISOString(),
        });
      });
    }
    
    if (Array.isArray(reviews)) {
      reviews.slice(-5).forEach(review => {
        activities.push({
          type: 'review',
          message: `New review: ${review.rating} stars`,
          time: review.createdAt || new Date().toISOString(),
        });
      });
    }

    return activities.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 5);
  };

  if (loading) return <div className="dashboard"><p>Loading dashboard...</p></div>;
  if (error) return (
    <div className="dashboard">
      <p className="error">{error}</p>
      <button onClick={fetchStats} className="retry-button">Retry</button>
    </div>
  );

  return (
    <div className="dashboard">
      <h1>Dashboard Overview</h1>
      
      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Total Listings</h3>
            <p className="stat-number">{stats.totalListings}</p>
            <span className="stat-subtext">{stats.activeListings} active</span>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>Total Users</h3>
            <p className="stat-number">{stats.totalUsers}</p>
            <span className="stat-subtext">Registered users</span>
          </div>
        </div>
        <div className="stat-card warning">
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <h3>Avg Rating</h3>
            <p className="stat-number">{stats.averageRating}</p>
            <span className="stat-subtext">{stats.totalReviews} reviews</span>
          </div>
        </div>
        <div className="stat-card info">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h3>Total Bookings</h3>
            <p className="stat-number">{stats.totalBookings}</p>
            <span className="stat-subtext">{stats.pendingBookings} pending</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-container">
        <div className="chart-card large">
          <h3>Bookings Trend</h3>
          {chartData.bookingsTrend && (
            <Line 
              data={chartData.bookingsTrend}
              options={{
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                  legend: { position: 'top' },
                  title: { display: false },
                },
              }}
            />
          )}
        </div>

        <div className="chart-card">
          <h3>Listings by Type</h3>
          {chartData.listingsByType && (
            <Doughnut 
              data={chartData.listingsByType}
              options={{
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                  legend: { position: 'bottom' },
                },
              }}
            />
          )}
        </div>

        <div className="chart-card">
          <h3>Reviews Distribution</h3>
          {chartData.reviewsDistribution && (
            <Bar 
              data={chartData.reviewsDistribution}
              options={{
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                  legend: { display: false },
                },
                scales: {
                  y: { beginAtZero: true },
                },
              }}
            />
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="recent-activity">
        <h3>Recent Activity</h3>
        <div className="activity-list">
          {chartData.recentActivity.length > 0 ? (
            chartData.recentActivity.map((activity, index) => (
              <div key={index} className={`activity-item ${activity.type}`}>
                <span className="activity-icon">
                  {activity.type === 'booking' ? '📅' : '⭐'}
                </span>
                <div className="activity-content">
                  <p>{activity.message}</p>
                  <span className="activity-time">
                    {new Date(activity.time).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p className="no-activity">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
