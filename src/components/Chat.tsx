import { useState, useEffect, useRef } from 'react';
import React from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, where, limit } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Send, User as UserIcon, MessageCircle, MoreVertical, Phone } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function Chat() {
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // For this simplified version, we'll use a 'global' chat or a specific logic
  // In a real app, chatId would be derived from participants
  const CHAT_ID = 'global_hall';

  useEffect(() => {
    const q = query(
      collection(db, 'chats', CHAT_ID, 'messages'),
      orderBy('timestamp', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });

    return unsubscribe;
  }, [CHAT_ID]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !newMessage.trim()) return;

    try {
      await addDoc(collection(db, 'chats', CHAT_ID, 'messages'), {
        senderId: auth.currentUser.uid,
        senderName: auth.currentUser.displayName || 'User',
        senderPhoto: auth.currentUser.photoURL,
        content: newMessage,
        timestamp: serverTimestamp()
      });
      setNewMessage('');
    } catch (err) {
      console.error(err);
    }
  };

  if (!auth.currentUser) {
    return (
      <div className="h-[calc(100vh-64px-64px)] sm:h-[calc(100vh-64px)] flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto text-red-600">
            <MessageCircle size={40} />
          </div>
          <h2 className="text-3xl font-black">Join the Hub</h2>
          <p className="text-zinc-500">Sign in to chat with other hunters and verify penny deals in real-time.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px-64px)] sm:h-[calc(100vh-64px)] flex flex-col bg-transparent relative z-10">
      {/* Chat header */}
      <div className="glass p-5 border-b border-white/10 flex items-center justify-between shadow-2xl mx-4 mt-4 rounded-t-[2rem]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-cyan-500 rounded-2xl flex items-center justify-center text-slate-900 font-black text-xl shadow-lg shadow-cyan-500/20">
            PF
          </div>
          <div>
            <h3 className="font-black uppercase tracking-tight text-white">Hunter Intel Hub</h3>
            <p className="text-[10px] text-cyan-400 font-black uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
              Direct Feed
            </p>
          </div>
        </div>
        <div className="flex gap-2">
           <button className="p-2.5 glass rounded-xl text-slate-400 hover:text-cyan-400 transition-all">
              <Phone size={20} />
           </button>
           <button className="p-2.5 glass rounded-xl text-slate-400 hover:text-cyan-400 transition-all">
              <MoreVertical size={20} />
           </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar glass border-x-0 border-white/10 mx-4">
        {messages.map((msg) => {
          const isMe = msg.senderId === auth.currentUser?.uid;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
              <div className={`flex gap-4 max-w-[85%] ${isMe ? 'flex-row-reverse' : ''}`}>
                <div className="w-10 h-10 rounded-2xl overflow-hidden shrink-0 border-2 border-white/5 shadow-xl">
                  <img src={msg.senderPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.senderId}`} alt="Avatar" className="w-full h-full bg-slate-800" />
                </div>
                <div className={`space-y-1.5 ${isMe ? 'items-end' : 'items-start'}`}>
                  {!isMe && <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{msg.senderName}</span>}
                  <div className={`p-4 rounded-3xl text-sm leading-relaxed ${
                    isMe 
                      ? 'bg-cyan-500 text-slate-900 rounded-tr-none shadow-2xl shadow-cyan-500/10 font-medium' 
                      : 'glass border-white/5 text-slate-200 rounded-tl-none shadow-xl'
                  }`}>
                    {msg.content}
                  </div>
                  <span className="text-[8px] text-slate-500 font-black uppercase tracking-tighter px-2">
                    {msg.timestamp ? formatDistanceToNow(msg.timestamp.toDate(), { addSuffix: true }) : 'Syncing...'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-transparent mx-4 mb-4 glass border-t-0 border-white/10 rounded-b-[2rem]">
        <form onSubmit={sendMessage} className="flex gap-3 bg-white/5 p-2 rounded-2xl border border-white/10 focus-within:border-cyan-500/50 transition-all">
          <input 
            type="text"
            placeholder="Transmit intel to the hub..."
            className="flex-1 bg-transparent px-4 py-2 outline-none text-sm text-white placeholder:text-slate-600"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <button className="p-3 bg-cyan-500 text-slate-900 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-xl shadow-cyan-500/10">
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
