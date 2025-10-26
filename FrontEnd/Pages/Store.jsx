import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query"; // CORRECT IMPORT
import { fetchDashboardData } from "../api/apiClient.js";
import { Card, CardHeader, CardTitle, CardContent } from "../Components/ui/card.jsx";
import { Button } from "../Components/ui/button.jsx";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../Components/ui/tabs.jsx";
import { Clock, Award, Coins, Gem, ShoppingCart, Check } from "lucide-react";
import { Badge } from "../Components/ui/badge.jsx";

const SCREENTIME_PACKAGES = [
  { minutes: 15, cost: 10, popular: false },
  { minutes: 30, cost: 18, popular: true },
  { minutes: 60, cost: 30, popular: false },
];

const RARITY_COLORS = {
  common: "bg-gray-100 text-gray-800 border-gray-200",
  rare: "bg-blue-100 text-blue-800 border-blue-200",
  epic: "bg-purple-100 text-purple-800 border-purple-200",
  legendary: "bg-amber-100 text-amber-800 border-amber-200"
};

export default function Store() {
  const queryClient = useQueryClient(); // CORRECT INITIALIZATION
  
  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboardData'],
    queryFn: fetchDashboardData
  });

  const [purchaseSuccess, setPurchaseSuccess] = useState(null);

  const handlePurchase = async (pkg) => {
    try {
        const response = await fetch('http://localhost:5000/api/purchase-time', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ minutes: pkg.minutes, cost: pkg.cost })
        });
        const result = await response.json();
        if (result.status === 'success') {
            alert(result.message);
            queryClient.invalidateQueries({ queryKey: ['dashboardData'] });
        } else {
            alert('Purchase failed. Please try again.');
        }
    } catch (error) {
        console.error("Failed to call purchase API:", error);
        alert("Error: Could not communicate with the backend server.");
    }
  };
  
  if (isLoading) return <div className="p-8">Loading Store...</div>;
  if (isError) return <div className="p-8 text-red-600">Error loading store data. Please try logging in again.</div>;

  const { user, user_badges, all_badges } = data;
  const ownedBadgeIds = user_badges.map(ub => ub.badge_id);

  return (
    <div className="p-4 md:p-8 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Store</h1>
          <p className="text-purple-600">Spend your currency on rewards</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-purple-600 to-purple-800 border-none shadow-xl text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm mb-1">Daily Currency</p>
                  <p className="text-4xl font-bold">{user.daily_currency}</p>
                </div>
                <Coins className="w-12 h-12 text-white/30" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-amber-500 to-amber-700 border-none shadow-xl text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm mb-1">Legacy Currency</p>
                  <p className="text-4xl font-bold">{user.legacy_currency}</p>
                </div>
                <Gem className="w-12 h-12 text-white/30" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="screentime" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2 mx-auto">
            <TabsTrigger value="screentime" className="flex items-center gap-2">
              <Clock className="w-4 h-4" /> Screentime
            </TabsTrigger>
            <TabsTrigger value="badges" className="flex items-center gap-2">
              <Award className="w-4 h-4" /> Badges
            </TabsTrigger>
          </TabsList>

          <TabsContent value="screentime" className="space-y-4">
            <div className="grid md:grid-cols-3 gap-6">
              {SCREENTIME_PACKAGES.map((pkg, idx) => (
                <Card key={idx} className={`relative shadow-lg hover:shadow-xl transition-shadow duration-300 ${pkg.popular ? 'border-purple-300 border-2' : 'border-purple-100'}`}>
                  {pkg.popular && ( <div className="absolute -top-3 left-1/2 transform -translate-x-1/2"> <Badge className="bg-purple-600 text-white">Most Popular</Badge> </div> )}
                  <CardHeader className="text-center pb-4">
                    <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4"> <Clock className="w-8 h-8 text-purple-600" /> </div>
                    <CardTitle className="text-3xl font-bold text-gray-900">{pkg.minutes}</CardTitle>
                    <p className="text-gray-500">minutes</p>
                  </CardHeader>
                  <CardContent className="text-center space-y-4">
                    <div className="flex items-center justify-center gap-2">
                      <Coins className="w-5 h-5 text-purple-600" /> <span className="text-2xl font-bold text-purple-700">{pkg.cost}</span>
                    </div>
                    <Button className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800" disabled={user.daily_currency < pkg.cost} onClick={() => handlePurchase(pkg)}>
                      <ShoppingCart className="w-4 h-4 mr-2" /> Purchase
                    </Button>
                    {user.daily_currency < pkg.cost && ( <p className="text-xs text-red-600">Need {pkg.cost - user.daily_currency} more coins</p> )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="badges" className="space-y-4">
            <div className="grid md:grid-cols-3 gap-6">
              {all_badges.map((badge) => {
                const owned = ownedBadgeIds.includes(badge.id);
                return (
                  <Card key={badge.id} className={`shadow-lg hover:shadow-xl transition-all duration-300 ${owned ? 'opacity-60 border-green-200' : 'border-purple-100'}`}>
                    <CardHeader className="text-center pb-4">
                      <div className="text-6xl mb-3">{badge.icon}</div>
                      <CardTitle className="text-xl font-bold text-gray-900">{badge.name}</CardTitle>
                      <Badge variant="outline" className={`${RARITY_COLORS[badge.rarity]} mx-auto mt-2`}>{badge.rarity}</Badge>
                    </CardHeader>
                    <CardContent className="text-center space-y-4">
                      <p className="text-sm text-gray-600">{badge.description}</p>
                      <div className="flex items-center justify-center gap-2">
                        <Gem className="w-5 h-5 text-amber-600" /> <span className="text-2xl font-bold text-amber-700">{badge.legacy_cost}</span>
                      </div>
                      {owned ? ( <Button disabled className="w-full bg-green-600"> <Check className="w-4 h-4 mr-2" /> Owned </Button> ) : (
                        <Button className="w-full bg-gradient-to-r from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800" disabled={user.legacy_currency < badge.legacy_cost} onClick={() => handlePurchase(badge)}>
                          <ShoppingCart className="w-4 h-4 mr-2" /> Purchase
                        </Button>
                      )}
                      {!owned && user.legacy_currency < badge.legacy_cost && ( <p className="text-xs text-red-600">Need {badge.legacy_cost - user.legacy_currency} more legacy coins</p> )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}