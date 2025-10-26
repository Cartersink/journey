import React from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchDashboardData } from "../api/apiClient.js";
import { Card, CardHeader, CardTitle, CardContent } from "../Components/ui/card.jsx";
import { Award } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "../Components/ui/badge.jsx";

const RARITY_COLORS = {
  common: "bg-gray-100 text-gray-800 border-gray-200",
  rare: "bg-blue-100 text-blue-800 border-blue-200",
  epic: "bg-purple-100 text-purple-800 border-purple-200",
  legendary: "bg-amber-100 text-amber-800 border-amber-200"
};

export default function Badges() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  const { data: userBadges = [], isLoading } = useQuery({
    queryKey: ['userBadges'],
    queryFn: () => base44.entities.UserBadge.filter({ created_by: user?.email }, '-earned_date'),
    enabled: !!user,
    initialData: [],
  });

  const { data: allBadges = [] } = useQuery({
    queryKey: ['allBadges'],
    queryFn: () => base44.entities.Badge.list(),
    initialData: [],
  });

  const getBadgeDetails = (badgeId) => {
    return allBadges.find(b => b.id === badgeId);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Badges</h1>
          <p className="text-purple-600">Your earned achievements</p>
        </div>

        <Card className="mb-8 bg-gradient-to-r from-purple-600 to-purple-800 border-none shadow-xl text-white">
          <CardContent className="p-8 text-center">
            <Award className="w-16 h-16 text-amber-300 mx-auto mb-4" />
            <h2 className="text-5xl font-bold mb-2">{userBadges.length}</h2>
            <p className="text-white/80">Total Badges Earned</p>
          </CardContent>
        </Card>

        {userBadges.length === 0 ? (
          <Card className="shadow-lg">
            <CardContent className="p-12 text-center">
              <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No Badges Yet</h3>
              <p className="text-gray-600">
                Visit the store to purchase your first badge with legacy currency!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {userBadges.map((userBadge) => {
              const badgeDetails = getBadgeDetails(userBadge.badge_id);
              return (
                <Card key={userBadge.id} className="shadow-lg hover:shadow-xl transition-all duration-300 border-purple-100">
                  <CardHeader className="text-center pb-4">
                    <div className="text-7xl mb-4 animate-pulse">{userBadge.badge_icon}</div>
                    <CardTitle className="text-2xl font-bold text-gray-900">
                      {userBadge.badge_name}
                    </CardTitle>
                    {badgeDetails && (
                      <Badge variant="outline" className={`${RARITY_COLORS[badgeDetails.rarity]} mx-auto mt-2`}>
                        {badgeDetails.rarity}
                      </Badge>
                    )}
                  </CardHeader>
                  <CardContent className="text-center space-y-3">
                    {badgeDetails && (
                      <p className="text-gray-600 text-sm">{badgeDetails.description}</p>
                    )}
                    <div className="pt-4 border-t border-gray-100">
                      <p className="text-xs text-gray-500">Earned on</p>
                      <p className="text-sm font-medium text-purple-700">
                        {format(new Date(userBadge.earned_date), "MMMM d, yyyy")}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}