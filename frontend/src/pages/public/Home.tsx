import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Sparkles, Brain, ArrowRight, Scissors, Coffee, CalendarRange, Flame, Dumbbell } from 'lucide-react';
import { offerService } from '../../services/offerService';
import { Offer } from '../../types';
import { OfferCard } from '../../components/OfferCard';
import { OfferSkeletonGrid } from '../../components/Skeleton';
import { useToast } from '../../hooks/useToast';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // AI suggestion tool state
  const [businessInput, setBusinessInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<any>(null);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const data = await offerService.getOffers({ activeOnly: true });
        setOffers(data.slice(0, 3)); // show first 3
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOffers();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/offers?search=${encodeURIComponent(search)}`);
    }
  };

  const handleAiSuggestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessInput.trim()) {
      toast.warning('Please enter your business type or details first.');
      return;
    }

    setAiLoading(true);
    setAiSuggestion(null);

    // Emulate AI latency
    setTimeout(() => {
      const inputLower = businessInput.toLowerCase();
      let suggestion = {
        title: "Introductory Special Offer",
        category: "Other",
        originalPrice: 1000,
        offerPrice: 499,
        capacity: 10,
        frequency: "Daily Slots (10 AM - 12 PM)",
        rationale: "Based on general demand trends, a 50% discount increases slots booking fill rate by 70%."
      };

      if (inputLower.includes('gym') || inputLower.includes('fitness') || inputLower.includes('workout')) {
        suggestion = {
          title: "Elite 3-Day Fitness Bootcamp Access",
          category: "Gym",
          originalPrice: 1500,
          offerPrice: 299,
          capacity: 12,
          frequency: "Morning slots: 7 AM - 9 AM | Evening slots: 6 PM - 8 PM",
          rationale: "Targeting working professionals in the evening and fitness enthusiast early risers yields maximum occupancy."
        };
      } else if (inputLower.includes('salon') || inputLower.includes('hair') || inputLower.includes('spa') || inputLower.includes('beauty')) {
        suggestion = {
          title: "Premium Hydrating Facial & Haircut Package",
          category: "Salon",
          originalPrice: 2200,
          offerPrice: 899,
          capacity: 5,
          frequency: "Weekdays 12 PM - 3 PM (Off-peak hours)",
          rationale: "Offering off-peak lunchtime discounts fills empty staff slots and boosts average ticket value."
        };
      } else if (inputLower.includes('turf') || inputLower.includes('football') || inputLower.includes('cricket') || inputLower.includes('sports')) {
        suggestion = {
          title: "Mid-Week Late Night Floodlight Turf Slot",
          category: "Turf",
          originalPrice: 2500,
          offerPrice: 1499,
          capacity: 1, // entire turf
          frequency: "Tuesday & Wednesday nights: 9 PM - 11 PM",
          rationale: "Fills low-demand mid-week nights for recreation leagues, maintaining consistent revenue."
        };
      } else if (inputLower.includes('cafe') || inputLower.includes('restaurant') || inputLower.includes('food') || inputLower.includes('dining')) {
        suggestion = {
          title: "Premium Unlimited Buffet & Drinks Deal",
          category: "Restaurant",
          originalPrice: 999,
          offerPrice: 499,
          capacity: 25,
          frequency: "Thursday 4 PM - 7 PM (Pre-weekend)",
          rationale: "Pre-weekend buffet slots increase group dinner bookings and beverage upsells."
        };
      }

      setAiSuggestion(suggestion);
      setAiLoading(false);
      toast.success('AI smart suggestion generated successfully!');
    }, 1500);
  };

  const categories = [
    { label: 'Gyms & Fitness', icon: Dumbbell, value: 'gym', color: 'from-violet-500 to-fuchsia-500' },
    { label: 'Salons & Spas', icon: Scissors, value: 'salon', color: 'from-pink-500 to-rose-500' },
    { label: 'Football Turfs', icon: Flame, value: 'turf', color: 'from-emerald-500 to-teal-500' },
    { label: 'Restaurants & Cafes', icon: Coffee, value: 'restaurant', color: 'from-amber-500 to-orange-500' }
  ];

  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. Hero Showcase Section */}
      <section className="relative overflow-hidden pt-20 pb-16 px-4 text-center bg-slate-900 glow-purple">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-brand-purple/20 via-[#0F172A] to-[#0F172A]" />
        
        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
          <span className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-brand-purple/10 text-brand-violet border border-brand-purple/20 font-bold text-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Limited Slots. Unbeatable Pricing.</span>
          </span>
          
          <h1 className="text-4xl sm:text-6xl font-extrabold text-white font-sans tracking-tight leading-tight">
            Book Premium Offers at <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-violet to-brand-cyan">Slashed Prices</span>
          </h1>
          
          <p className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Businesses post time-limited exclusive slots. Grab gym passes, salon sessions, restaurant buffet vouchers, and football turfs before they fill up!
          </p>

          {/* Search box Form */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center max-w-lg mx-auto bg-slate-800/80 border border-slate-700/80 p-2 rounded-2xl gap-2 shadow-2xl">
            <div className="flex-1 flex items-center relative w-full px-3">
              <Search className="w-5 h-5 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Search gyms, salons, turfs nearby..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent border-none focus:outline-none text-white text-sm py-2 px-2.5 focus:ring-0"
              />
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-purple to-brand-violet text-white font-bold text-sm shadow-md transition-transform hover:scale-102"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* 2. Category selection block */}
      <section className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="text-center md:text-left space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold">Explore by Category</h2>
          <p className="text-xs text-slate-400 font-bold">Pick your sector to see tailored slot timings.</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.value}
                to={`/offers?category=${cat.value}`}
                className="group p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/60 shadow-sm hover:shadow-lg transition-all text-center flex flex-col items-center space-y-3"
              >
                <div className={`p-4 rounded-2xl bg-gradient-to-tr ${cat.color} text-white shadow-md`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 group-hover:text-brand-purple dark:group-hover:text-brand-cyan transition-colors">
                  {cat.label}
                </h3>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Deals Grid */}
      <section className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold">Hot Deal Offers</h2>
            <p className="text-xs text-slate-400 font-bold">Top booking slots selling out fast today.</p>
          </div>
          <Link 
            to="/offers" 
            className="flex items-center space-x-1 font-bold text-xs text-brand-purple dark:text-brand-cyan hover:underline"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <OfferSkeletonGrid count={3} />
        ) : offers.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-500">
            <CalendarRange className="w-8 h-8 mx-auto text-slate-400 mb-2" />
            <p className="text-sm font-bold">No active promotional slots available right now.</p>
            <p className="text-xs text-slate-400">Please check back in a little while.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Mock AI Smart Suggestion panel */}
      <section className="max-w-4xl mx-auto px-4">
        <div className="rounded-3xl border border-slate-250 dark:border-slate-800 p-6 md:p-8 bg-white dark:bg-slate-900/40 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 p-10 bg-brand-purple/5 rounded-full blur-3xl" />
          
          <div className="space-y-6 relative z-10">
            <div className="flex items-center space-x-2 text-brand-purple dark:text-brand-cyan">
              <Brain className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-widest">Merchant Toolbox Mock</span>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-extrabold">Smart Offer AI Assistant</h2>
              <p className="text-xs text-slate-400 font-bold leading-relaxed">
                Struggling to configure slot sizes or pricing? Enter your business category (e.g. gym, hair spa, turf) and let our AI suggest optimal pricing strategies.
              </p>
            </div>

            <form onSubmit={handleAiSuggestion} className="flex gap-3">
              <input
                type="text"
                value={businessInput}
                onChange={(e) => setBusinessInput(e.target.value)}
                placeholder="e.g. Boxing Gym, Vegan Restaurant, Hair Blowdry"
                className="flex-1 px-4 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="px-5 py-2.5 rounded-xl bg-brand-purple text-white hover:bg-brand-violet font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                {aiLoading ? 'Thinking...' : 'Suggest'}
              </button>
            </form>

            {/* suggestion result */}
            {aiSuggestion && (
              <div className="p-5 rounded-2xl bg-brand-purple/5 border border-brand-purple/10 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-850 dark:text-white">{aiSuggestion.title}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-brand-cyan text-slate-900">
                    {aiSuggestion.category}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium block">Price Structure</span>
                    <span className="font-extrabold text-slate-700 dark:text-slate-200">
                      ₹{aiSuggestion.offerPrice} <span className="line-through text-[10px] text-slate-400">₹{aiSuggestion.originalPrice}</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block">Proposed Schedule</span>
                    <span className="font-extrabold text-slate-700 dark:text-slate-200">{aiSuggestion.frequency}</span>
                  </div>
                </div>

                <hr className="border-brand-purple/10" />

                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">AI Rationale</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic">
                    "{aiSuggestion.rationale}"
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      </section>

    </div>
  );
};
