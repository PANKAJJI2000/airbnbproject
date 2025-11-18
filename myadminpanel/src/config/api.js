const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080'; // Update with your backend URL

export const API_ENDPOINTS = {
  // Listings
  listings: `${API_BASE_URL}/api/listings`,
  listing: (id) => `${API_BASE_URL}/api/listings/${id}`,
  
  // Users - you may need to create this route in your backend
  users: `${API_BASE_URL}/api/users`,
  user: (id) => `${API_BASE_URL}/api/users/${id}`,
  
  // Reviews
  reviews: `${API_BASE_URL}/api/reviews`,
  review: (id) => `${API_BASE_URL}/api/reviews/${id}`,
  
  // Bookings
  bookings: `${API_BASE_URL}/api/bookings`,
  booking: (id) => `${API_BASE_URL}/api/bookings/${id}`,
};

export const apiRequest = async (url, options = {}) => {
  try {
    console.log('Making request to:', url); // Debug log
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include', // Include cookies if using sessions
    });

    console.log('Response status:', response.status); // Debug log

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const textResponse = await response.text();
      console.error('Non-JSON response:', textResponse.substring(0, 200));
      throw new Error('Response is not JSON. Backend may be returning HTML error page. Check console for details.');
    }

    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
};
