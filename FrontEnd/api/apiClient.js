// --- START OF CORRECTED apiClient.js ---

const API_URL = "http://localhost:5000"; // The address of your Flask server

/**
 * A function to fetch all the data needed for the app.
 * It gets the saved token from Local Storage and sends it to the python server.
 */
export const fetchDashboardData = async () => {
  // 1. Get the token from the browser's memory
  const token = localStorage.getItem('strava_token');

  // 2. If there's no token, we are not logged in. Throw an error.
  //    React Query will catch this error and show the 'isError' state.
  if (!token) {
    console.error("apiClient: No auth token found in localStorage.");
    throw new Error("No auth token found. Please login.");
  }

  console.log("apiClient: Found token. Attempting to fetch data from server...");

  // 3. Send the request to the Python server, WITH the token in the header.
  const response = await fetch(`${API_URL}/api/dashboard`, {
    headers: {
      'Authorization': `Bearer ${token}`, // This is the critical line
      'Content-Type': 'application/json'
    }
  });

  // 4. If the server responds with an error (e.g., token expired), throw an error.
  if (!response.ok) {
    console.error("apiClient: Server responded with an error.", response.status);
    throw new Error('Failed to fetch data from the server. Your session may have expired.');
  }

  console.log("apiClient: Successfully fetched data from server.");

  // 5. If everything is okay, return the JSON data.
  return response.json();
};