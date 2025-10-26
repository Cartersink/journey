import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Coins, Gem, Info } from "lucide-react";
import { Alert, AlertDescription } from "../Components/ui/alert.jsx";
import { fetchDashboardData } from "../api/apiClient.js";
import CurrencyCard from "../Components/dashboard/CurrencyCard.jsx";
import ScreentimeCard from "../Components/dashboard/ScreentimeCard.jsx";
import GoalsWidget from "../Components/dashboard/GoalsWidget.jsx";
import QuickStats from "../Components/dashboard/QuickStats.jsx";

export default function Dashboard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboardData'],
    queryFn: fetchDashboardData
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" />
      </div>
    );
  }

  if (isError) {
    return (
        <div className="p-8 text-center">
            <h2 className="text-xl font-bold text-red-600">Failed to Load Data</h2>
            <p className="text-gray-600 mt-2">Please log in to connect your Strava account and see your dashboard.</p>
            <a href="http://localhost:5000/login" className="mt-4 inline-block bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold px-6 py-2 rounded-lg shadow-md hover:scale-105 transition-transform">
                Login with Strava
            </a>
        </div>
    )
  }
  
  const { user, goals, todayActivity, user_badges } = data;

  return (
    <div className="p-4 md:p-8 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome Back, {user.full_name}!</h1>
            <p className="text-purple-600">Track your journey, earn rewards</p>
          </div>
        </div>

        <Alert className="mb-8 bg-gradient-to-r from-purple-50 to-amber-50 border-purple-200">
          <Info className="h-4 w-4 text-purple-600" />
          <AlertDescription className="text-gray-700">
            <strong>How it works:</strong> Your Strava activities automatically sync and earn you daily currency (10 coins per mile). 
            Any unused daily currency is automatically converted to legacy currency at midnight. 
            Use daily currency to buy screentime, and legacy currency to purchase exclusive badges!
          </AlertDescription>
        </Alert>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <CurrencyCard
            title="Daily Currency"
            amount={user.daily_currency}
            icon={Coins}
            gradient="bg-gradient-to-br from-purple-600 to-purple-800"
            subtext="Converts to legacy at midnight"
          />
          <CurrencyCard
            title="Legacy Currency"
            amount={user.legacy_currency}
            icon={Gem}
            gradient="bg-gradient-to-br from-amber-500 to-amber-700"
            subtext="Permanent balance"
          />
        </div>

        <QuickStats 
          totalDistance={user.total_distance}
          badgeCount={user_badges.length}
          currentStreak={todayActivity ? 1 : 0}
        />

        <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <ScreentimeCard 
          initialTimeInMinutes={user.screentime_remaining}
          />
          <GoalsWidget goals={goals} />
        </div>

        <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-purple-100">
          <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
            <Info className="w-5 h-5 text-blue-600" />
            Strava Integration
          </h3>
          <p className="text-gray-700 mb-4">
            Your distance data is automatically imported from Strava. Make sure your Strava account is connected to track your progress and earn currency!
          </p>
          <p className="text-sm text-gray-600">
            Note: Strava integration is handled through your backend API. New activities will sync automatically and update your currency balance.
          </p>
        </div>
      </div>
    </div>
  );
}