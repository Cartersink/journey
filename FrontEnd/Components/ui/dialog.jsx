import React from 'react';

// A simple placeholder for the dialog components
export const Dialog = ({ children, ...props }) => <div {...props}>{children}</div>;
export const DialogContent = ({ children, ...props }) => <div {...props}>{children}</div>;
export const DialogHeader = ({ children, ...props }) => <div {...props}>{children}</div>;
export const DialogTitle = ({ children, ...props }) => <div {...props}>{children}</div>;