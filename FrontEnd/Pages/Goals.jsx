import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchDashboardData } from "../api/apiClient.js";
import { Card, CardHeader, CardTitle, CardContent } from "../Components/ui/card.jsx";
import { Button } from "../Components/ui/button.jsx";
import { Input } from "../Components/ui/input.jsx";
import { Label } from "../Components/ui/label.jsx";
import { Progress } from "../Components/ui/progress.jsx";
import { Target, Plus, Trophy, X } from "lucide-react";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../Components/ui/dialog.jsx";

export default function Goals() {
  // Get all data from our single API endpoint
  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboardData'],
    queryFn: fetchDashboardData
  });
  
  // We keep the state for controlling the pop-up dialog
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: "",
    target_distance: "",
    deadline: "",
    reward_currency: ""
  });
  
  if (isLoading) return <div>Loading Goals...</div>;
  if (isError) return <div>Error loading goal data.</div>;
  
  // Destructure the goals array from our API data
  const { goals } = data;

  // Placeholder function for the demo
  const handleCreateGoal = (e) => {
    e.preventDefault();
    alert("Creating goals is not implemented in this demo.");
    setShowCreateDialog(false);
  };
  
  const handleDeleteGoal = (goal) => {
    alert(`Deleting goal "${goal.title}" is not implemented in this demo.`);
  };

  const activeGoals = goals.filter(g => !g.completed);
  const completedGoals = goals.filter(g => g.completed);

  return (
    <div className="p-4 md:p-8 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Goals</h1>
            <p className="text-purple-600">Track your distance milestones</p>
          </div>
          <Button 
            onClick={() => setShowCreateDialog(true)}
            className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Goal
          </Button>
        </div>

        {activeGoals.length === 0 && completedGoals.length === 0 ? (
          <Card className="shadow-lg">
            <CardContent className="p-12 text-center">
              <Target className="w-16 h-16 text-purple-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No Goals Yet</h3>
              <p className="text-gray-600 mb-6">
                Set your first distance goal and start tracking your progress!
              </p>
              <Button 
                onClick={() => setShowCreateDialog(true)}
                className="bg-gradient-to-r from-purple-600 to-purple-700"
              >
                Create Your First Goal
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {activeGoals.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Target className="w-6 h-6 text-purple-600" />
                  Active Goals
                </h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {activeGoals.map((goal) => {
                    const progress = Math.min((goal.current_progress / goal.target_distance) * 100, 100);
                    return (
                      <Card key={goal.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300 border-purple-100">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-xl">{goal.title}</CardTitle>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteGoal(goal)} // Disabled delete for demo
                            >
                              <X className="w-4 h-4 text-gray-400" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-gray-600">Progress</span>
                              <span className="font-semibold text-purple-700">
                                {goal.current_progress.toFixed(1)} / {goal.target_distance} mi
                              </span>
                            </div>
                            <Progress value={progress} className="h-3" />
                          </div>
                          <div className="flex justify-between items-center pt-2 border-t">
                            <div>
                              <p className="text-xs text-gray-500">Deadline</p>
                              <p className="text-sm font-medium">{format(new Date(goal.deadline), "MMM d, yyyy")}</p>
                            </div>
                            {goal.reward_currency && (
                              <div className="text-right">
                                <p className="text-xs text-gray-500">Reward</p>
                                <p className="text-sm font-bold text-purple-700">+{goal.reward_currency} coins</p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {completedGoals.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-amber-600" />
                  Completed Goals
                </h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {completedGoals.map((goal) => (
                    <Card key={goal.id} className="shadow-lg border-green-200 bg-green-50/30">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-xl flex items-center gap-2">
                            {goal.title}
                            <Trophy className="w-5 h-5 text-amber-600" />
                          </CardTitle>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteGoal(goal)} // Disabled delete for demo
                          >
                            <X className="w-4 h-4 text-gray-400" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="text-center py-4">
                          <p className="text-3xl font-bold text-green-700 mb-1">
                            {goal.target_distance} mi
                          </p>
                          <p className="text-sm text-gray-600">Goal Completed!</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Goal</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Goal Title</Label>
                <Input
                  id="title"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                  placeholder="e.g., Walk 50 miles this month"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="target">Target Distance (miles)</Label>
                <Input
                  id="target"
                  type="number"
                  step="0.1"
                  min="0"
                  value={newGoal.target_distance}
                  onChange={(e) => setNewGoal({...newGoal, target_distance: e.target.value})}
                  placeholder="50"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deadline">Deadline</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={newGoal.deadline}
                  onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reward">Bonus Reward (optional)</Label>
                <Input
                  id="reward"
                  type="number"
                  min="0"
                  value={newGoal.reward_currency}
                  onChange={(e) => setNewGoal({...newGoal, reward_currency: e.target.value})}
                  placeholder="Extra currency on completion"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-gradient-to-r from-purple-600 to-purple-700">
                  Create Goal
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}