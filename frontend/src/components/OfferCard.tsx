import React from 'react';
import { Link } from 'react-router-dom';
import { Tag, Users, ArrowRight } from 'lucide-react';
import { Offer } from '../types';
import { CountdownTimer } from './CountdownTimer';

interface OfferCardProps {
  offer: Offer;
}

export const OfferCard: React.FC<OfferCardProps> = ({ offer }) => {
  // Calculate total capacity vs booked to show remaining seats in card
  const totalCapacity = offer.slots.reduce((sum, s) => sum + s.capacity, 0);
  const totalBooked = offer.slots.reduce((sum, s) => sum + s.bookedCount, 0);
  const remaining = Math.max(0, totalCapacity - totalBooked);
  const isSoldOut = remaining === 0;

  // Banner image category placeholders
  const getBannerImage = (category: string) => {
    switch (category.toLowerCase()) {
      case 'gym':
        return 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&auto=format&fit=crop&q=60';
      case 'salon':
        return 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&auto=format&fit=crop&q=60';
      case 'turf':
        return 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=400&auto=format&fit=crop&q=60';
      case 'restaurant':
        return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&auto=format&fit=crop&q=60';
      case 'clinic':
        return 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=400&auto=format&fit=crop&q=60';
      default:
        return 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&auto=format&fit=crop&q=60';
    }
  };

  return (
    <div className="group relative rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-purple-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      
      {/* Badge discount & image */}
      <div className="relative h-48 overflow-hidden shrink-0">
        <img 
          src={getBannerImage(offer.category)} 
          alt={offer.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        
        {/* Category tag */}
        <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-brand-cyan text-slate-950 flex items-center gap-1">
          <Tag className="w-3.5 h-3.5" />
          {offer.category}
        </span>

        {/* Discount badge */}
        <span className="absolute top-4 right-4 px-3 py-1 rounded-lg text-xs font-black bg-gradient-to-r from-red-500 to-amber-500 text-white shadow-md animate-pulse">
          {Math.round(offer.discountPercentage)}% OFF
        </span>

        {/* Countdown Timer Overlaid */}
        <div className="absolute bottom-3 left-4 right-4">
          <CountdownTimer endDate={offer.endDate} className="text-xs py-1" />
        </div>
      </div>

      {/* Details body */}
      <div className="p-5 flex flex-col flex-grow">
        <p className="text-xs text-slate-400 font-bold mb-1 uppercase tracking-wider">{offer.businessName}</p>
        <h3 className="font-extrabold text-base line-clamp-1 group-hover:text-brand-purple dark:group-hover:text-brand-cyan transition-colors">
          {offer.title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4 line-clamp-2">
          {offer.description}
        </p>

        {/* Seats and capacity progress bar */}
        <div className="space-y-1.5 mt-auto">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-brand-purple" />
              {isSoldOut ? 'Sold Out' : `${remaining} Seats Left`}
            </span>
            <span>Capacity: {totalCapacity}</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                isSoldOut 
                  ? 'bg-red-500' 
                  : remaining < 5 
                    ? 'bg-gradient-to-r from-amber-500 to-red-500' 
                    : 'bg-gradient-to-r from-brand-purple to-brand-cyan'
              }`}
              style={{ width: `${(totalBooked / Math.max(1, totalCapacity)) * 100}%` }}
            />
          </div>
        </div>

        <hr className="border-slate-100 dark:border-slate-850 my-4" />

        {/* Pricing & CTA */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-slate-400 line-through text-xs font-medium mr-1.5">₹{offer.originalPrice}</span>
            <span className="text-xl font-extrabold text-slate-900 dark:text-white">₹{offer.offerPrice}</span>
          </div>

          <Link 
            to={`/offers/${offer.id}`}
            className={`flex items-center space-x-1 px-4 py-2 rounded-xl font-bold text-xs transition-all ${
              isSoldOut 
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-brand-purple to-brand-violet hover:from-brand-violet hover:to-brand-purple text-white shadow-md shadow-purple-500/10 hover:translate-x-0.5'
            }`}
          >
            <span>{isSoldOut ? 'Closed' : 'Book Slot'}</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

      </div>

    </div>
  );
};
