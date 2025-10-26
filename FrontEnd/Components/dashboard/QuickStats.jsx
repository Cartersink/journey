import React from 'react';
import { Card } from '../ui/card.jsx'; // Corrected
import { TrendingUp, Award, MapPin } from "lucide-react";


export default function QuickStats({ totalDistance, badgeCount, currentStreak }) {
  const stats = [
    { label: "Total Distance", value: `${totalDistance.toFixed(1)} mi`, icon: MapPin, color: "text-blue-600" },
    { label: "Badges Earned", value: badgeCount, icon: Award, color: "text-amber-600" },
    { label: "Day Streak", value: currentStreak, icon: TrendingUp, color: "text-green-600" }
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      {stats.map((stat, idx) => (
        <Card key={idx} className="p-4 border-purple-100 shadow-md hover:shadow-lg transition-shadow duration-300">
          <div className="flex flex-col items-center text-center">
            <stat.icon className={`w-6 h-6 mb-2 ${stat.color}`} />
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}