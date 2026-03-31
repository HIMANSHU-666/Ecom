import { Star } from 'lucide-react';

export default function StarRating({ rating, onRate, size = 'sm', showCount, count }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-6 h-6' };

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onRate?.(star)}
          className={onRate ? 'cursor-pointer' : 'cursor-default'}
          disabled={!onRate}
        >
          <Star
            className={`${sizes[size]} ${
              star <= rating
                ? 'fill-amber-400 text-amber-400'
                : star - 0.5 <= rating
                ? 'fill-amber-200 text-amber-400'
                : 'text-gray-300'
            }`}
          />
        </button>
      ))}
      {showCount && <span className="text-sm text-gray-500 ml-1">({count || 0})</span>}
    </div>
  );
}
