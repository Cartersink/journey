import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card.jsx";
import { Clock, Play, Pause } from "lucide-react";
import { Button } from "../ui/button.jsx";
import { useQueryClient } from '@tanstack/react-query';

// Helper function to format seconds into MM:SS
const formatTime = (totalSeconds) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export default function ScreentimeCard({ initialTimeInMinutes }) {
  const queryClient = useQueryClient();

  // Convert initial minutes to seconds for our timer state
  const [secondsRemaining, setSecondsRemaining] = useState(initialTimeInMinutes * 60);
  // 'paused', 'running'
  const [timerState, setTimerState] = useState('paused');

  // This is the core timer logic
  useEffect(() => {
    // Only run the interval if the timer is in the 'running' state
    if (timerState !== 'running') {
      return;
    }

    // If we run out of time, stop the timer and block the sites
    if (secondsRemaining <= 0) {
      setTimerState('paused');
      handlePause(); // Automatically call the pause/block function
      return;
    }

    // Set up an interval that ticks down every second
    const timerId = setInterval(() => {
      setSecondsRemaining(prev => prev - 1);
    }, 1000);

    // Cleanup function: clear the interval when the component unmounts or state changes
    return () => clearInterval(timerId);
  }, [secondsRemaining, timerState]);


  // Function to call the backend to UNBLOCK sites
  const handleStart = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/start-timer', { method: 'POST' });
      const result = await response.json();
      if (result.status === 'success') {
        setTimerState('running');
        console.log("Timer started, sites should be unblocked.");
      }
    } catch (error) {
      console.error("Failed to start timer:", error);
      alert("Error: Could not contact server to start timer.");
    }
  };

  const handlePause = useCallback(async () => {
    setTimerState('paused'); // Immediately pause the UI timer

    try {
        const response = await fetch('http://localhost:5000/api/pause-timer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            // Send the remaining time to the backend in the same request
            body: JSON.stringify({ minutes: Math.floor(secondsRemaining / 60) })
        });

        const result = await response.json();

        if (result.status === 'success') {
            console.log("Pause signal sent to backend. Websites should now be blocked.");
        } else {
            console.error("Backend reported an error during pause:", result.message);
            alert("Error: Could not block websites. Please check the server.");
        }
    } catch (error) {
        console.error("Failed to call pause API:", error);
        alert("Error: Could not communicate with the backend server.");
    }
  }, [secondsRemaining]);


  // The UI for our new timer component
  return (
    <Card className="shadow-lg border-purple-100">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="w-5 h-5 text-purple-600" />
          Screentime Session
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center">
          <p className="text-6xl font-bold text-gray-800 mb-4">
            {formatTime(secondsRemaining)}
          </p>
        </div>
        
        <div className="flex justify-center gap-4">
          {timerState === 'paused' ? (
            <Button 
              className="w-full bg-green-600 hover:bg-green-700"
              onClick={handleStart}
              disabled={secondsRemaining <= 0}
            >
              <Play className="w-5 h-5 mr-2" />
              Start Session
            </Button>
          ) : (
            <Button 
              className="w-full bg-amber-600 hover:bg-amber-700"
              onClick={handlePause}
            >
              <Pause className="w-5 h-5 mr-2" />
              Pause Session
            </Button>
          )}
        </div>
        {secondsRemaining <= 0 && (
          <p className="text-center text-sm text-red-600 mt-4">
            You're out of time! Purchase more in the store.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
