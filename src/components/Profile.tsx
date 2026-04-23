import { useState, useEffect } from 'react';
import { db, auth, logout } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { User, Settings, LogOut, Heart, Package, Star, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

export default function Profile() {
  const [favorites, setFavorites] = useState<any[]>([]);
  const [myPosts, setMyPosts] = useState<any[]>([]);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    // Fetch favorites
    const favQuery = query(collection(db, 'users', user.uid, 'favorites'));
    const unsubFav = onSnapshot(favQuery, async (snapshot) => {
      const favIds = snapshot.docs.map(d => d.id);
      // In a real app, fetch the full deal data for these IDs
      // For demo, we'll just show the count
      setFavorites(favIds);
    });

    // Fetch my submissions
    const postQuery = query(collection(db, 'deals'), where('reporterId', '==', user.uid));
    const unsubPost = onSnapshot(postQuery, (snapshot) => {
      setMyPosts(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubFav();
      unsubPost();
    };
  }, [user]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-center space-y-4">
        <h2 className="text-2xl font-bold">Please sign in to view your profile</h2>
        <p className="text-zinc-500">Track your favorite deals and community contributions.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8 space-y-12 relative z-10">
      {/* Profile Header */}
      <section className="glass border-white/10 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden text-center sm:text-left flex flex-col sm:flex-row items-center gap-8">
        <div className="absolute top-0 right-0 p-10 opacity-5 bg-cyan-400 blur-3xl w-64 h-64 rounded-full -mr-20 -mt-20" />
        
        <div className="w-24 h-24 rounded-[2rem] border-4 border-cyan-400 p-1 overflow-hidden shadow-xl shadow-cyan-500/20 relative z-10">
          <img 
            src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} 
            alt="Avatar" 
            className="w-full h-full rounded-[1.5rem] bg-slate-800" 
          />
        </div>
        
        <div className="flex-1 space-y-2 relative z-10">
          <h1 className="text-3xl font-black uppercase tracking-tight text-white">{user.displayName || 'Anonymous Hunter'}</h1>
          <p className="text-slate-400 font-medium">{user.email}</p>
          <div className="flex flex-wrap gap-4 pt-4 justify-center sm:justify-start">
            <Stat label="Submissions" value={myPosts.length} />
            <Stat label="Favorites" value={favorites.length} />
            <Stat label="Reputation" value={myPosts.length * 50 + 10} />
          </div>
        </div>

        <div className="flex sm:flex-col gap-2 relative z-10">
          <button className="p-3 glass rounded-2xl text-slate-400 hover:text-cyan-400 transition-all border-white/5">
            <Settings size={22} />
          </button>
          <button 
            onClick={() => logout()}
            className="p-3 glass rounded-2xl text-red-400 hover:bg-red-400/10 transition-all border-white/5"
          >
            <LogOut size={22} />
          </button>
        </div>
      </section>

      {/* Activity Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Recent Submissions */}
        <section className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
              <Package size={20} className="text-cyan-400" />
              Recent Signals
            </h2>
          </div>

          <div className="space-y-4">
            {myPosts.length > 0 ? myPosts.slice(0, 3).map(post => (
              <div key={post.id} className="glass border-white/5 p-6 rounded-[2.5rem] flex items-center gap-6 hover:border-cyan-500/30 transition-all shadow-xl group cursor-pointer">
                <div className="w-14 h-14 glass border-white/10 rounded-2xl flex items-center justify-center text-slate-500 group-hover:text-cyan-400 group-hover:border-cyan-500/30 transition-all">
                  <Package size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-black uppercase tracking-tight text-white line-clamp-1 group-hover:text-cyan-400 transition-colors">{post.title}</h4>
                  <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">{post.store} • ${post.originalPrice}</p>
                </div>
                <div className="penny-badge text-[9px] font-black uppercase px-3 py-1.5 rounded-xl italic">1¢</div>
              </div>
            )) : (
              <div className="glass border-white/5 p-12 rounded-[2.5rem] text-center border-dashed border-white/10">
                <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">No Signals Broadcasted Yet</p>
              </div>
            )}
          </div>
        </section>

        {/* Saved intel */}
        <section className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
              <Heart size={20} className="text-pink-400" />
              Locked Intel
            </h2>
          </div>
          
          <div className="space-y-4">
            {favorites.length > 0 ? (
              <div className="glass border-white/5 p-12 rounded-[2.5rem] text-center border-dashed border-white/10">
                <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Registry expansion in progress</p>
              </div>
            ) : (
              <div className="glass border-white/5 p-12 rounded-[2.5rem] text-center border-dashed border-white/10">
                <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">No Intel Locked Yet</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string, value: number }) {
  return (
    <div className="text-center sm:text-left glass border-white/5 px-4 py-2 rounded-2xl">
      <p className="text-xl font-black text-white">{value}</p>
      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{label}</p>
    </div>
  );
}
