import { useState, useEffect } from 'react';
import React from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, where, limit } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { MessageSquare, ThumbsUp, User as UserIcon, Calendar, MessageCircle, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function Forum() {
  const [posts, setPosts] = useState<any[]>([]);
  const [newPost, setNewPost] = useState('');
  const [postTitle, setPostTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('General');

  const categories = ['General', 'Walmart Tips', 'Home Depot Tips', 'Success Stories', 'Questions'];

  useEffect(() => {
    const q = query(
      collection(db, 'forum'),
      where('category', '==', activeCategory),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPosts(postsData);
      setLoading(false);
    });

    return unsubscribe;
  }, [activeCategory]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !newPost.trim() || !postTitle.trim()) return;

    try {
      await addDoc(collection(db, 'forum'), {
        title: postTitle,
        content: newPost,
        category: activeCategory,
        authorId: auth.currentUser.uid,
        authorName: auth.currentUser.displayName || 'Learner',
        likes: 0,
        createdAt: serverTimestamp()
      });
      setNewPost('');
      setPostTitle('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8 relative z-10">
      {/* Sidebar Categories */}
      <aside className="space-y-6">
        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Discovery Categories</h2>
        <div className="space-y-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`w-full text-left px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeCategory === cat 
                  ? 'bg-cyan-500 text-slate-900 shadow-xl shadow-cyan-500/20' 
                  : 'text-slate-500 hover:text-slate-300 glass border-white/5 hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </aside>

      <div className="space-y-8">
        {/* New Post Form */}
        {auth.currentUser ? (
          <form onSubmit={handlePost} className="glass border-white/10 rounded-[2.5rem] p-8 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <MessageSquare size={120} />
            </div>
            <h3 className="font-black uppercase tracking-tight flex items-center gap-3 text-white">
              <div className="w-10 h-10 bg-cyan-500 rounded-xl flex items-center justify-center text-slate-900">
                <MessageCircle size={20} />
              </div>
              Start a new signal
            </h3>
            <div className="space-y-4">
              <input 
                required
                type="text"
                placeholder="Topic heading..."
                className="w-full bg-white/5 border border-white/10 px-5 py-4 rounded-2xl outline-none font-bold text-lg focus:border-cyan-500 transition-all text-white placeholder:text-slate-600 shadow-inner"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
              />
              <textarea 
                required
                placeholder="Share coordinates, success stories, or ask for backup..."
                className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl outline-none min-h-[140px] text-slate-300 resize-none focus:border-cyan-500 transition-all placeholder:text-slate-600 shadow-inner"
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
              />
            </div>
            <div className="flex justify-between items-center bg-black/20 p-2 rounded-2xl">
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest px-4 shrink-0">Categorizing in {activeCategory}</span>
              <button className="px-8 py-3 bg-cyan-500 text-slate-900 rounded-xl text-xs font-black uppercase flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-cyan-500/20">
                Broadcast Discussion
                <Send size={14} />
              </button>
            </div>
          </form>
        ) : (
          <div className="glass border-white/10 p-12 rounded-[2.5rem] text-center border-dashed">
            <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Auth Required for Signal Transmission</p>
          </div>
        )}

        {/* Posts List */}
        <div className="space-y-6">
          {posts.map(post => (
            <div key={post.id} className="glass border-white/5 p-8 rounded-[2.5rem] space-y-6 hover:border-cyan-500/30 transition-all shadow-xl group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 glass border-white/10 rounded-2xl flex items-center justify-center border-2 border-cyan-400 p-0.5 overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.authorId}`} alt="Avatar" className="w-full h-full rounded-2xl bg-slate-800" />
                </div>
                <div>
                  <h4 className="text-sm font-black uppercase text-white group-hover:text-cyan-400 transition-colors">{post.authorName}</h4>
                  <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest flex items-center gap-2">
                    <Calendar size={12} className="text-cyan-400" />
                    {post.createdAt ? formatDistanceToNow(post.createdAt.toDate()) + ' ago' : 'Just now'}
                  </p>
                </div>
              </div>
              
              <div className="space-y-3">
                <h3 className="text-2xl font-black uppercase tracking-tight text-white leading-none">{post.title}</h3>
                <p className="text-slate-400 leading-relaxed line-clamp-3 text-sm font-medium">
                  {post.content}
                </p>
              </div>

              <div className="flex items-center gap-6 pt-6 border-t border-white/5">
                <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-cyan-400 transition-colors">
                  <ThumbsUp size={16} />
                  {post.likes || 0} Votes
                </button>
                <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-cyan-400 transition-colors">
                  <MessageCircle size={16} />
                  Responses
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
