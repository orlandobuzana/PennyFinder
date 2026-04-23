import { useState } from 'react';
import React from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth, handleFirestoreError } from '../lib/firebase';
import { Camera, Barcode, MapPin, Tag, ArrowRight, CheckCircle2, ChevronLeft } from 'lucide-react';
import BarcodeScanner from 'react-qr-barcode-scanner';
import { motion, AnimatePresence } from 'motion/react';

const CATEGORIES = ['Electronics', 'Tools', 'Home', 'Groceries', 'Toys', 'Clothing', 'Other'];
const STORES = ['Walmart', 'Home Depot', 'Target', 'Best Buy', 'Dollar General', 'CVS', 'Other'];

export default function SubmitDeal() {
  const [step, setStep] = useState(1);
  const [scanning, setScanning] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Electronics',
    upc: '',
    store: 'Walmart',
    storeAddress: '',
    originalPrice: '',
    lat: 0,
    lng: 0
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleScan = (err: any, result: any) => {
    if (result) {
      setFormData(prev => ({ ...prev, upc: result.text }));
      setScanning(false);
      setStep(2);
    }
  };

  const getMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setFormData(prev => ({ ...prev, lat: pos.coords.latitude, lng: pos.coords.longitude }));
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      alert("Please sign in to submit a deal");
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'deals'), {
        ...formData,
        originalPrice: parseFloat(formData.originalPrice),
        reporterId: auth.currentUser.uid,
        reporterName: auth.currentUser.displayName || 'Anonymous',
        status: 'active',
        rating: 5,
        numRatings: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setSuccess(true);
    } catch (error) {
      handleFirestoreError(error, 'create', '/deals');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto p-10 text-center space-y-8 flex flex-col items-center justify-center min-h-[70vh] animate-in zoom-in duration-500">
        <div className="w-24 h-24 bg-cyan-500 rounded-3xl flex items-center justify-center text-slate-900 shadow-[0_0_30px_rgba(34,211,238,0.4)] rotate-12">
          <CheckCircle2 size={48} />
        </div>
        <div className="space-y-2">
          <h2 className="text-4xl font-black uppercase tracking-tighter text-white">Broadcast Successful!</h2>
          <p className="text-slate-400 font-medium">Your find has been verified and added to the global radar. You earned <span className="text-cyan-400">+50 Reputation</span>.</p>
        </div>
        <button 
          onClick={() => { setSuccess(false); setStep(1); setFormData({
            title: '', category: 'Electronics', upc: '', store: 'Walmart', storeAddress: '', originalPrice: '', lat: 0, lng: 0
          })}}
          className="px-10 py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all active:scale-95 w-full"
        >
          Post another signal
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-8 space-y-12 relative z-10">
      <div className="flex items-center justify-between pt-8">
        <div className="space-y-1">
          <div className="inline-block px-3 py-1 glass rounded-full text-[10px] font-bold uppercase tracking-widest text-cyan-400 mb-1">Node Entry</div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-white">Transmit <span className="text-cyan-400 accent-glow">Find</span></h1>
        </div>
        <div className="flex gap-2">
          {[1, 2].map(i => (
            <div key={i} className={`w-12 h-2 rounded-full transition-all duration-500 ${step >= i ? 'bg-cyan-500 shadow-[0_0_10px_#22d3ee]' : 'glass border-white/10'}`} />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <div className="glass border-white/10 rounded-[3rem] p-12 text-center space-y-8 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12">
                <Barcode size={200} />
              </div>
              {scanning ? (
                <div className="rounded-[2rem] overflow-hidden aspect-video bg-black relative shadow-2xl border-2 border-cyan-500/30">
                  <BarcodeScanner
                    onUpdate={handleScan}
                    width="100%"
                    height="100%"
                  />
                  <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-0.5 bg-cyan-400 shadow-[0_0_15px_#22d3ee] animate-pulse" />
                  <button 
                    onClick={() => setScanning(false)}
                    className="absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-2.5 glass border-white/20 text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-red-500/20 active:scale-95 transition-all"
                  >
                    Abort Scan
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-20 h-20 bg-cyan-500 rounded-[2rem] flex items-center justify-center text-slate-900 mx-auto shadow-xl shadow-cyan-500/20 rotate-3 group-hover:rotate-0 transition-transform">
                    <Barcode size={40} />
                  </div>
                  <div className="space-y-3 relative z-10">
                    <h3 className="text-2xl font-black uppercase tracking-tight text-white leading-none">Optical UPC Capture</h3>
                    <p className="text-sm text-slate-400 font-medium">Scan the product signature for automated data entry.</p>
                  </div>
                  <button 
                    onClick={() => setScanning(true)}
                    className="w-full py-5 bg-cyan-500 text-slate-900 rounded-[1.5rem] font-black uppercase tracking-widest text-sm flex items-center justify-center gap-3 hover:bg-cyan-400 transition-all shadow-xl shadow-cyan-500/20 active:scale-95"
                  >
                    <Camera size={20} />
                    Initialize Lens
                  </button>
                  <button 
                    onClick={() => setStep(2)}
                    className="text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-[0.2em] transition-all"
                  >
                    Manually Override
                  </button>
                </>
              )}
            </div>

            <div className="glass border-white/5 p-6 rounded-[2rem] flex items-start gap-4">
              <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500 shrink-0 border border-amber-500/20">
                <Tag size={20} />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-black uppercase tracking-widest text-white">UPC Protocol</p>
                <p className="text-xs text-slate-400 leading-relaxed font-medium">Penny items often hide behind outdated shelf tags. Use the UPC to confirm the true price signal at checkout nodes.</p>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.form 
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            onSubmit={handleSubmit}
            className="space-y-8"
          >
            <button 
              type="button"
              onClick={() => setStep(1)}
              className="flex items-center gap-2 text-[10px] font-black text-slate-500 hover:text-cyan-400 uppercase tracking-widest transition-all"
            >
              <ChevronLeft size={16} /> Revert to Scan
            </button>

            <div className="glass border-white/10 rounded-[3rem] p-10 space-y-8 shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-10 opacity-5 scale-150 rotate-[-12deg]">
                 <ShoppingBag size={140} />
               </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10">
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-500 ml-5">Product Label</label>
                  <input 
                    required
                    type="text" 
                    placeholder="e.g. Masterwork Drill Kit"
                    className="w-full p-5 bg-white/5 border border-white/10 focus:border-cyan-500 rounded-2xl outline-none text-white font-bold placeholder:text-slate-600 transition-all shadow-inner"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-500 ml-5">Classification</label>
                  <select 
                    className="w-full p-5 bg-white/5 border border-white/10 focus:border-cyan-500 rounded-2xl outline-none appearance-none text-white font-bold transition-all shadow-inner"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-500 ml-5">Node / Retailer</label>
                  <select 
                    className="w-full p-5 bg-white/5 border border-white/10 focus:border-cyan-500 rounded-2xl outline-none appearance-none text-white font-bold transition-all shadow-inner"
                    value={formData.store}
                    onChange={(e) => setFormData({...formData, store: e.target.value})}
                  >
                    {STORES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-500 ml-5">Market Value</label>
                  <div className="relative">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-500">$</span>
                    <input 
                      required
                      type="number" 
                      step="0.01"
                      placeholder="0.00"
                      className="w-full p-5 pl-10 bg-white/5 border border-white/10 focus:border-cyan-500 rounded-2xl outline-none text-white font-bold placeholder:text-slate-600 transition-all shadow-inner"
                      value={formData.originalPrice}
                      onChange={(e) => setFormData({...formData, originalPrice: e.target.value})}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-500 ml-5">Operational Area</label>
                  <div className="relative flex gap-3">
                    <input 
                      required
                      type="text" 
                      placeholder="Street, Node ID, or City..."
                      className="flex-1 p-5 bg-white/5 border border-white/10 focus:border-cyan-500 rounded-2xl outline-none text-white font-bold placeholder:text-slate-600 transition-all shadow-inner"
                      value={formData.storeAddress}
                      onChange={(e) => setFormData({...formData, storeAddress: e.target.value})}
                    />
                    <button 
                      type="button"
                      onClick={getMyLocation}
                      className="p-5 glass border-white/10 rounded-2xl shadow-xl text-cyan-400 hover:bg-cyan-500/10 active:scale-95 transition-all"
                    >
                      <MapPin size={24} />
                    </button>
                  </div>
                </div>
              </div>

              <button 
                disabled={isSubmitting}
                className="w-full py-6 bg-cyan-600 text-slate-900 rounded-[2rem] font-black uppercase tracking-widest text-sm hover:bg-cyan-500 active:scale-[0.98] transition-all disabled:opacity-50 shadow-2xl shadow-cyan-600/20"
              >
                {isSubmitting ? 'Syncing Transmission...' : 'Lock Signal @ $0.01'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
