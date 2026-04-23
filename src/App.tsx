import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Map as MapIcon, 
  Search, 
  MessageCircle, 
  User, 
  PlusCircle, 
  Bell, 
  Moon, 
  Sun,
  LayoutGrid,
  ChevronRight,
  TrendingUp,
  MapPin,
  Barcode
} from 'lucide-react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { auth, signInWithGoogle, logout, db } from './lib/firebase';

// Components (will be defined in separate files or below for start)
import MapView from './components/MapView';
import DealList from './components/DealList';
import SubmitDeal from './components/SubmitDeal';
import Forum from './components/Forum';
import Chat from './components/Chat';
import Profile from './components/Profile';

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{title: string, body: string} | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Simulate Push Notification for new deals
  useEffect(() => {
    const unsub = onSnapshot(query(collection(db, 'deals'), orderBy('createdAt', 'desc'), limit(1)), (snap) => {
      if (!snap.empty && !loading) {
        const newDeal = snap.docs[0].data();
        if (newDeal.createdAt?.seconds > Date.now() / 1000 - 10) { // recently added
           setNotification({ title: 'New Penny Deal!', body: `${newDeal.title} found at ${newDeal.store}` });
           setTimeout(() => setNotification(null), 5000);
        }
      }
    });
    return unsub;
  }, [loading]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-white dark:bg-zinc-950">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white font-bold"
        >
          1¢
        </motion.div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-[#020617] text-slate-100 transition-colors duration-300 selection:bg-cyan-500/30 selection:text-cyan-400">
        <div className="mesh-bg" />
        
        {/* Notification Toast */}
        <AnimatePresence>
          {notification && (
            <motion.div 
              initial={{ y: -100, opacity: 0 }}
              animate={{ y: 20, opacity: 1 }}
              exit={{ y: -100, opacity: 0 }}
              className="fixed top-16 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm"
            >
              <div className="glass text-white p-4 rounded-3xl shadow-2xl flex items-center gap-4">
                <div className="w-10 h-10 bg-cyan-500 rounded-full flex items-center justify-center text-slate-900 shrink-0">
                  <Bell size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate accent-glow">{notification.title}</p>
                  <p className="text-xs opacity-70 truncate">{notification.body}</p>
                </div>
                <button onClick={() => setNotification(null)} className="p-1 opacity-50 hover:opacity-100">
                  <ChevronRight size={20} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top Navbar */}
        <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10 px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center text-slate-900 font-bold">
              P
            </div>
            <span className="font-bold text-xl tracking-tight hidden sm:block uppercase">Penny<span className="text-cyan-400">Scout</span></span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            
            {user ? (
              <Link to="/profile" className="w-9 h-9 rounded-full border-2 border-cyan-400 p-0.5 overflow-hidden">
                <img 
                  src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} 
                  alt="Avatar"
                  className="w-full h-full rounded-full bg-slate-700" 
                />
              </Link>
            ) : (
              <button 
                onClick={signInWithGoogle}
                className="px-5 py-1.5 glass bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/20 transition-all"
              >
                Sign In
              </button>
            )}
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 pt-16 pb-20 sm:pb-0">
          <Routes>
            <Route path="/" element={<HomeOverview />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/deals" element={<DealList />} />
            <Route path="/submit" element={<SubmitDeal />} />
            <Route path="/forum" element={<Forum />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>

        {/* Bottom Navigation (Mobile) */}
        <nav className="fixed bottom-0 left-0 right-0 sm:hidden z-50 glass border-t border-white/10 flex justify-around items-center py-3">
          <NavIcon to="/map" icon={<MapIcon size={22} />} label="Map" />
          <NavIcon to="/deals" icon={<Search size={22} />} label="Explore" />
          <NavIcon to="/submit" icon={<PlusCircle size={26} className="text-cyan-500" />} label="Post" />
          <NavIcon to="/forum" icon={<LayoutGrid size={22} />} label="Forum" />
          <NavIcon to="/chat" icon={<MessageCircle size={22} />} label="Chat" />
        </nav>
      </div>
    </Router>
  );
}

function NavIcon({ to, icon, label }: { to: string, icon: any, label: string }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link to={to} className="flex flex-col items-center gap-1 group">
      <div className={`transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`}>
        {icon}
      </div>
      <span className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-500'}`}>
        {isActive ? <span className="accent-glow">{label}</span> : label}
      </span>
    </Link>
  );
}

function HomeOverview() {
  return (
    <div className="max-w-4xl mx-auto p-4 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <section className="space-y-4 pt-10 text-center sm:text-left">
        <div className="inline-block px-3 py-1 glass rounded-full text-[10px] font-bold uppercase tracking-widest text-cyan-400 mb-2">Live Penny Price Engine</div>
        <h1 className="text-4xl sm:text-7xl font-black tracking-tighter text-balance leading-[0.9]">
          HUNT THE VIBE. <br />
          <span className="text-cyan-400 accent-glow">COLLECT THE COINS.</span>
        </h1>
        <p className="text-lg text-slate-400 max-w-xl mx-auto sm:mx-0">
          The ultimate community command center for 1¢ finds at national retailers.
        </p>
        <div className="flex flex-wrap gap-4 pt-4 justify-center sm:justify-start">
          <Link to="/map" className="px-8 py-4 bg-cyan-600 text-white rounded-2xl font-black flex items-center gap-3 hover:bg-cyan-500 transition-all shadow-xl shadow-cyan-500/20 active:scale-95">
            <MapIcon size={20} />
            LAUNCH RADAR
          </Link>
          <Link to="/deals" className="px-8 py-4 glass text-white rounded-2xl font-black flex items-center gap-3 hover:bg-white/10 transition-all active:scale-95">
            RECENT SIGNALS
          </Link>
        </div>
      </section>

      {/* Featured Stores */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StoreCard 
          name="Walmart" 
          info="Check the 'Unmarked Clearance' end-caps. Electronics souvent ring up 1¢ even when labeled full price."
          accent="cyan"
        />
        <StoreCard 
          name="Home Depot" 
          info="Scan items with SKU ending in yellow/orange. Items marked for 'Return to Vendor' become 1¢ when kept on floor."
          accent="amber"
        />
      </section>

      {/* Featured Grid */}
       <section className="glass rounded-[2rem] p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black flex items-center gap-2 tracking-tight uppercase">
            <TrendingUp size={20} className="text-cyan-400" />
            Active Signals
          </h2>
          <Link to="/deals" className="text-xs font-bold text-cyan-400 flex items-center hover:underline uppercase tracking-widest">
            Scan All <ChevronRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <DealThumb title="Samsung Pro Buds" price="0.01" store="Walmart" />
          <DealThumb title="Ryobi One+ Drill" price="0.01" store="Home Depot" />
          <DealThumb title="Designer Pillows" price="0.01" store="Target" className="hidden sm:block" />
        </div>
      </section>
    </div>
  );
}

function StoreCard({ name, info, accent }: { name: string, info: string, accent: 'cyan' | 'amber' }) {
  const accentColor = accent === 'cyan' ? 'border-cyan-500/30' : 'border-amber-500/30';
  const nameColor = accent === 'cyan' ? 'text-cyan-400' : 'text-amber-400';
  
  return (
    <div className={`p-8 glass rounded-[2rem] border-l-4 ${accentColor} space-y-3 hover:bg-white/10 transition-all`}>
      <h3 className={`text-2xl font-black uppercase tracking-tight ${nameColor}`}>{name}</h3>
      <p className="text-xs text-slate-400 leading-relaxed font-medium">
        {info}
      </p>
    </div>
  );
}

function DealThumb({ title, price, store, className = "" }: { title: string, price: string, store: string, className?: string }) {
  return (
    <div className={`glass rounded-3xl p-5 group hover:border-cyan-500/50 transition-all ${className} relative overflow-hidden`}>
      <div className="absolute top-0 right-0 penny-badge text-[8px] font-black uppercase px-2 py-1 rounded-bl-lg">Penny find</div>
      <div className="w-full aspect-square bg-slate-800/50 rounded-2xl mb-4 flex items-center justify-center text-slate-600 group-hover:text-cyan-400 transition-colors">
        <Barcode size={40} strokeWidth={1} />
      </div>
      <h4 className="font-bold text-sm truncate uppercase tracking-tight">{title}</h4>
      <div className="flex justify-between items-end mt-2">
        <span className="text-2xl font-black text-white">$0.01</span>
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">{store}</span>
      </div>
    </div>
  );
}
