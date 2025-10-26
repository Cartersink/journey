import React from 'react';
import { Card } from '../ui/card.jsx'; // Corrected
import { motion } from "framer-motion";

export default function CurrencyCard({ title, amount, icon: Icon, gradient, subtext }) {
  return (
    <motion.div
      
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`relative overflow-hidden border-none shadow-xl ${gradient}`}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full transform translate-x-8 -translate-y-8" />
        <div className="p-6 relative">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-white/80 text-sm font-medium mb-1">{title}</p>
              <h3 className="text-4xl font-bold text-white">{amount}</h3>
              {subtext && <p className="text-white/70 text-xs mt-2">{subtext}</p>}
            </div>
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <Icon className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}