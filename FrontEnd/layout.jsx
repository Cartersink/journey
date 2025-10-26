import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "./utils/utils.js"; // Corrected Path
import { Home, Store, Award, Target, Sparkles } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "./Components/ui/sidebar.jsx"; // Corrected Path
import { useQuery } from "@tanstack/react-query";
import { fetchDashboardData } from "./api/apiClient.js"; // Corrected Path

const navigationItems = [
  { title: "Dashboard", url: createPageUrl("Dashboard"), icon: Home, },
  { title: "Store", url: createPageUrl("Store"), icon: Store, },
  { title: "Goals", url: createPageUrl("Goals"), icon: Target, },
];

export default function Layout({ children }) {
  const location = useLocation();
  const { data } = useQuery({ queryKey: ['dashboardData'], queryFn: fetchDashboardData });
  const user = data?.user;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-purple-50 via-white to-amber-50">
        <Sidebar className="border-r border-purple-100">
          <SidebarHeader className="border-b border-purple-100 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-amber-300" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 text-lg">Journey</h2>
                <p className="text-xs text-purple-600">Earn. Move. Achieve.</p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-3">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild className={`hover:bg-purple-50 hover:text-purple-700 transition-all duration-200 rounded-xl mb-1 ${ location.pathname === item.url ? 'bg-gradient-to-r from-purple-100 to-purple-50 text-purple-800 shadow-sm' : '' }`}>
                        <Link to={item.url} className="flex items-center gap-3 px-4 py-3">
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t border-purple-100 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-sm">{user?.full_name?.[0]?.toUpperCase() || 'U'}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate">{user?.full_name || 'Traveler'}</p>
                <p className="text-xs text-purple-600 truncate">Keep moving forward</p>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1 flex flex-col">
          <header className="bg-white/80 backdrop-blur-sm border-b border-purple-100 px-6 py-4 md:hidden">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-purple-50 p-2 rounded-xl transition-colors duration-200" />
              <h1 className="text-xl font-bold text-gray-900">Journey</h1>
            </div>
          </header>
          <div className="flex-1 overflow-auto">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  );
}