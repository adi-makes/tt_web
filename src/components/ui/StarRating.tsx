import React from "react";
import { Star } from "lucide-react";

interface StarRatingProps {
  count?: number;
  className?: string;
}

export function StarRating({ count = 5, className = "" }: StarRatingProps) {
  return (
    <div
      className={`flex items-center gap-1 ${className}`}
      aria-label={`${count} out of ${count} stars`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <Star
          key={i}
          className="h-4 w-4 fill-[#FBBF24] text-[#FBBF24] drop-shadow-[0_2px_6px_rgba(251,191,36,0.45)]"
        />
      ))}
    </div>
  );
}
