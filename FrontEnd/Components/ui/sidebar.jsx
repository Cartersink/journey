import React from 'react';
// Simple placeholders for the sidebar
export const SidebarProvider = ({ children }) => <div>{children}</div>;
export const Sidebar = ({ className, children }) => <aside className={className}>{children}</aside>;
export const SidebarHeader = ({ className, children }) => <div className={className}>{children}</div>;
export const SidebarContent = ({ className, children }) => <div className={className}>{children}</div>;
export const SidebarGroup = ({ children }) => <div>{children}</div>;
export const SidebarGroupContent = ({ children }) => <div>{children}</div>;
export const SidebarMenu = ({ children }) => <ul>{children}</ul>;
export const SidebarMenuItem = ({ children }) => <li>{children}</li>;
export const SidebarMenuButton = ({ children }) => <div>{children}</div>;
export const SidebarFooter = ({ className, children }) => <div className={className}>{children}</div>;
export const SidebarTrigger = ({ className }) => <button className={className}>Menu</button>;