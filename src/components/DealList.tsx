import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  TrendingUp, 
  Clock, 
  Tag,
  ArrowUpDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const CATEGORIES = ['All', 'Electronics', 'Tools', 'Home', 'Groceries', 'Toys', 'Clothing'];
const STORES = ['All', 'Walmart', 'Home Depot', 'Target', 'Best Buy'];

export default function DealList() {
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeStore, setActiveStore] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'rating' | 'popularity'>('newest');

  useEffect(() => {
    let q = query(collection(db, 'deals'));
    
    if (activeCategory !== 'All') {
      q = query(q, where('category', '==', activeCategory));
    }
    if (activeStore !== 'All') {
      q = query(q, where('store', '==', activeStore));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const dealsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
      
      // Client-side sorting for more flexibility
      let sorted = [...dealsData];
      if (sortBy === 'newest') {
        sorted.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      } else if (sortBy === 'rating') {
        sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      }

      setDeals(sorted);
      setLoading(false);
    });

    return unsubscribe;
  }, [activeCategory, activeStore, sortBy]);

  const filteredDeals = deals.filter(deal => 
    deal.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-8 space-y-8 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
        <div className="space-y-1">
          <div className="inline-block px-3 py-1 glass rounded-full text-[10px] font-bold uppercase tracking-widest text-cyan-400 mb-2">Marketplace</div>
          <h1 className="text-4xl font-black tracking-tighter uppercase mb-2">Signals <span className="text-cyan-400 accent-glow">Radar</span></h1>
          <p className="text-slate-400 font-medium">Global feed of unconfirmed and verified penny items.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Filter by product SKU..."
              className="pl-10 pr-4 py-3 glass rounded-2xl outline-none text-sm w-[260px] focus:border-cyan-400 transition-all placeholder:text-slate-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex glass p-1 rounded-2xl">
            <button 
              onClick={() => setSortBy('newest')}
              className={`p-2.5 rounded-xl transition-all ${sortBy === 'newest' ? 'bg-white/10 text-cyan-400 shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <Clock size={18} />
            </button>
            <button 
              onClick={() => setSortBy('rating')}
              className={`p-2.5 rounded-xl transition-all ${sortBy === 'rating' ? 'bg-white/10 text-cyan-400 shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <Star size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Category Labels */}
      <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar relative z-10">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${
              activeCategory === cat 
                ? 'bg-cyan-500 text-slate-900 border-transparent shadow-lg shadow-cyan-500/20' 
                : 'glass border-white/5 text-slate-500 hover:text-slate-300 hover:bg-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      <AnimatePresence mode="popLayout">
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 relative z-10"
        >
          {filteredDeals.map((deal) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              key={deal.id}
              className="group glass rounded-[2.5rem] p-5 hover:border-cyan-500/50 transition-all cursor-pointer relative overflow-hidden flex flex-col"
            >
              <div className="absolute top-0 right-0 penny-badge text-[9px] px-3 py-1.5 rounded-bl-[1.5rem] font-black italic uppercase z-20">Penny Find</div>
              
              <div className="aspect-square bg-slate-800/40 rounded-[2rem] mb-5 overflow-hidden flex items-center justify-center text-slate-600 group-hover:text-cyan-400 transition-all relative">
                {deal.imageUrl ? (
                  <img src={deal.imageUrl} alt={deal.title} className="w-full h-full object-cover" />
                ) : (
                  <Tag size={60} strokeWidth={1} />
                )}
                {/* Glow effect on hover */}
                <div className="absolute inset-0 bg-cyan-400/0 group-hover:bg-cyan-400/5 transition-colors" />
              </div>
              
              <div className="space-y-4 flex-1 flex flex-col">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-cyan-400 uppercase tracking-widest mb-1">
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
                    {deal.status || 'Active'}
                  </div>
                  <h3 className="font-black text-xl leading-none uppercase tracking-tight group-hover:text-cyan-400 transition-colors line-clamp-2">{deal.title}</h3>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-white">$0.01</span>
                  <span className="text-xs text-slate-500 line-through font-bold">${deal.originalPrice}</span>
                </div>

                <div className="flex items-center justify-between pt-4 mt-auto border-t border-white/5">
                  <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <MapPin size={14} className="text-cyan-400" />
                    {deal.store}
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                    <Star size={12} className="text-yellow-400 fill-yellow-400" />
                    <span className="text-[10px] font-black text-white">{deal.rating || 0}</span>
                  </div>
                </div>
              </div>

              {/* Action Overlay */}
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center p-6 text-center space-y-4 z-30">
                <p className="text-xs font-bold text-slate-300">Located at:</p>
                <p className="text-sm font-black uppercase text-cyan-400">{deal.storeAddress || 'Address unlisted'}</p>
                <button className="w-full py-4 bg-cyan-500 text-slate-900 rounded-2xl font-black uppercase text-sm shadow-xl shadow-cyan-500/20 hover:scale-105 active:scale-95 transition-all">
                  Get Coordinates
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>

      {filteredDeals.length === 0 && !loading && (
        <div className="py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto">
            <Search size={32} className="text-zinc-400" />
          </div>
          <h3 className="text-xl font-bold">No deals found</h3>
          <p className="text-zinc-500">Try adjusting your filters or search query.</p>
          <button 
             onClick={() => { setActiveCategory('All'); setActiveStore('All'); setSearchQuery(''); }}
             className="text-red-600 font-bold hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
