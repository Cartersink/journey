import React from 'react';

// Simple placeholders for tabs
export const Tabs = ({ className, children }) => <div className={className}>{children}</div>;
export const TabsList = ({ className, children }) => <div className={className}>{children}</div>;
export const TabsTrigger = ({ className, children }) => <button className={className}>{children}</button>;
export const TabsContent = ({ className, children }) => <div className={className}>{children}</div>;