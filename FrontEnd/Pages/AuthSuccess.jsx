// This is the full and correct content for this file.
import React, { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

export default function AuthSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      // Save the token to the browser's local storage
      localStorage.setItem('strava_token', token);
      // Redirect to the main dashboard page
      navigate('/Pages/Dashboard.jsx');
    } else {
      // Handle error if no token is found
      navigate('/');
    }
  }, [searchParams, navigate]);

  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>Authenticating...</h1>
      <p>Please wait while we log you in.</p>
    </div>
  );
}