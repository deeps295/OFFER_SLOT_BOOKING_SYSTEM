import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { offerService } from '../../services/offerService';
import { Offer } from '../../types';
import { OfferCard } from '../../components/OfferCard';
import { OfferSkeletonGrid } from '../../components/Skeleton';
import { Search, Filter, Inbox } from 'lucide-react';

export const OfferListing: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [, setSelectedCity] = useState('');
  const [priceMax, setPriceMax] = useState(2500);
  const [availableOnly, setAvailableOnly] = useState(false);

  useEffect(() => {
    // Sync search query from URL params if any
    setSearchQuery(searchParams.get('search') || '');
    setSelectedCategory(searchParams.get('category') || '');
  }, [searchParams]);

  const fetchOffersList = async () => {
    setLoading(true);
    try {
      // Fetch active offers
      const data = await offerService.getOffers({ activeOnly: true });
      setOffers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffersList();
  }, []);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedCity('');
    setPriceMax(2500);
    setAvailableOnly(false);
    setSearchParams({});
  };

  // Client-side filtering logic
  const filteredOffers = offers.filter((o) => {
    // 1. Search Query (Title, Description, Category, Business Name)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match = 
        o.title.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q) ||
        (o.businessName && o.businessName.toLowerCase().includes(q));
      if (!match) return false;
    }

    // 2. Category Filter
    if (selectedCategory && o.category.toLowerCase() !== selectedCategory.toLowerCase()) {
      return false;
    }

    // 3. Price Filter
    if (o.offerPrice > priceMax) {
      return false;
    }

    // 4. Availability Filter
    if (availableOnly) {
      const remainingSeats = o.slots.reduce((sum, s) => sum + (s.capacity - s.bookedCount), 0);
      if (remainingSeats <= 0) return false;
    }

    return true;
  });

  const categoriesList = [
    { label: 'All', value: '' },
    { label: 'Gyms', value: 'gym' },
    { label: 'Salons', value: 'salon' },
    { label: 'Football Turfs', value: 'turf' },
    { label: 'Restaurants', value: 'restaurant' },
    { label: 'Clinics', value: 'clinic' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      
      {/* Page Title */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Active Offers Showcase</h1>
        <p className="text-xs text-slate-400 font-semibold">Browse limited promotional slots available right now near you.</p>
      </div>

      {/* Grid: Left Filters, Right Offer list */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Filters Panel */}
        <div className="lg:col-span-1 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 shadow-sm h-fit space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-brand-purple" />
              Filter Board
            </h2>
            <button 
              onClick={handleResetFilters}
              className="text-[10px] font-bold text-slate-400 hover:text-brand-purple transition-colors uppercase tracking-wider"
            >
              Reset All
            </button>
          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* Search Input */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Keyword Search</label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. Cardio, Haircut..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 pl-8 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-purple"
              />
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Select Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-purple font-medium"
            >
              {categoriesList.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              <span>Max Price</span>
              <span className="text-brand-cyan">₹{priceMax}</span>
            </div>
            <input
              type="range"
              min="100"
              max="2500"
              step="50"
              value={priceMax}
              onChange={(e) => setPriceMax(Number(e.target.value))}
              className="w-full accent-brand-purple dark:accent-brand-cyan bg-slate-200 dark:bg-slate-800 h-1 rounded-lg"
            />
          </div>

          {/* Checkbox Options */}
          <div className="pt-2">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-brand-purple focus:ring-brand-purple"
              />
              <span>Only Active Slots Left</span>
            </label>
          </div>

        </div>

        {/* Right Active Offers Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <OfferSkeletonGrid count={6} />
          ) : filteredOffers.length === 0 ? (
            <div className="p-16 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-500">
              <Inbox className="w-12 h-12 mx-auto text-slate-400 mb-2" />
              <p className="text-sm font-extrabold">No promotions match your filter criteria.</p>
              <p className="text-xs text-slate-400 mt-1 mb-4">Try clearing filters or checking other search keywords.</p>
              <button 
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-bold text-xs"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOffers.map((offer) => (
                <OfferCard key={offer.id} offer={offer} />
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
