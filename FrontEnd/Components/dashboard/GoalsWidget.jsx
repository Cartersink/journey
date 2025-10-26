import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card.jsx';
import { Progress } from '../ui/progress.jsx';
import { Target } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils/utils.js"; // Corrected
import { Button } from '../ui/button.jsx';

// --- The rest of the file is the same ---
// (Paste the rest of the GoalsWidget.jsx here)
export default function GoalsWidget({ goals }) {
  const activeGoals = goals.filter(g => !g.completed).slice(0, 3);

  return (
    <Card className="shadow-lg border-purple-100">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-600" />
            Active Goals
          </CardTitle>
          <Link to={createPageUrl("Goals")}>
            <Button variant="ghost" size="sm">View All</Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {activeGoals.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p className="mb-4">No active goals yet</p>
            <Link to={createPageUrl("Goals")}>
              <Button variant="outline">Create Your First Goal</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {activeGoals.map((goal) => {
              const progress = Math.min((goal.current_progress / goal.target_distance) * 100, 100);
              return (
                <div key={goal.id} className="space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">{goal.title}</p>
                      <p className="text-xs text-gray-500">
                        Due {format(new Date(goal.deadline), "MMM d, yyyy")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-purple-600">
                        {goal.current_progress.toFixed(1)} / {goal.target_distance} mi
                      </p>
                    </div>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}