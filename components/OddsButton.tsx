import React, { useEffect, useState, useRef } from 'react';
import { Odd } from '../types';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface Props {
  odd: Odd;
  onClick: () => void;
  isSelected: boolean;
}

export const OddsButton: React.FC<Props> = ({ odd, onClick, isSelected }) => {
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const prevValueRef = useRef(odd.value);

  useEffect(() => {
    // Detect significant value change
    if (Math.abs(odd.value - prevValueRef.current) > 0.001) {
      if (odd.value > prevValueRef.current) {
        setFlash('up');
      } else {
        setFlash('down');
      }
      prevValueRef.current = odd.value;

      // Reset flash after delay (duration of the visual effect)
      const timer = setTimeout(() => setFlash(null), 1000);
      return () => clearTimeout(timer);
    }
  }, [odd.value]);

  // Dynamic classes for Flash Effect: 
  // - When flashing: transition-none (Instant color change) + Scale Up
  // - When idle: duration-700 (Slow fade back) + Scale Normal
  
  let bgClass = "";
  let borderClass = "";
  let textClass = "";
  const transitionClass = flash ? "transition-none transform scale-105 z-10" : "transition-all duration-700 transform scale-100 z-0";

  if (isSelected) {
    bgClass = "bg-brand-500";
    borderClass = "border-brand-400";
    textClass = "text-white";
  } else if (flash === 'up') {
    bgClass = "bg-emerald-500/40"; // Clearer Green
    borderClass = "border-emerald-400";
    textClass = "text-emerald-300";
  } else if (flash === 'down') {
    bgClass = "bg-rose-500/40"; // Clearer Red
    borderClass = "border-rose-400";
    textClass = "text-rose-300";
  } else {
    bgClass = "bg-slate-800";
    borderClass = "border-slate-700 hover:border-slate-600";
    textClass = "text-brand-400";
  }

  return (
    <button
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center py-3 px-2 rounded-lg border w-full outline-none ${bgClass} ${borderClass} ${transitionClass}`}
    >
      {/* Trend Indicators (Only visible during flash) */}
      <div className={`absolute top-1 right-1 transition-opacity duration-300 ${flash ? 'opacity-100' : 'opacity-0'}`}>
        {flash === 'up' && <TrendingUp size={14} className="text-emerald-400" />}
        {flash === 'down' && <TrendingDown size={14} className="text-rose-400" />}
      </div>

      <span className={`text-xs font-medium mb-0.5 ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>
        {odd.label}
      </span>
      
      <span className={`text-sm font-bold tabular-nums ${textClass}`}>
        {odd.value.toFixed(2)}
      </span>
    </button>
  );
};
