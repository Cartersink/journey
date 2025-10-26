import React from 'react';

// A simple div that acts as a card
export const Card = ({ className, children }) => (
  <div className={`bg-white rounded-xl border border-gray-200 shadow-sm ${className}`}>
    {children}
  </div>
);

// These are just divs, but exporting them makes the imports work
export const CardHeader = ({ className, children }) => <div className={`p-6 ${className}`}>{children}</div>;
export const CardTitle = ({ className, children }) => <h3 className={`font-semibold ${className}`}>{children}</h3>;
export const CardContent = ({ className, children }) => <div className={`p-6 pt-0 ${className}`}>{children}</div>;
export const CardFooter = ({ className, children }) => <div className={`p-6 pt-0 ${className}`}>{children}</div>;