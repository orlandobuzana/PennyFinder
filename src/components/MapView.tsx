import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { useState, useEffect } from 'react';
import { collection, query, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { MapPin, Navigation, Info } from 'lucide-react';
import L from 'leaflet';

// Fix for default marker icons in React Leaflet
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const PennyIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #22d3ee; width: 30px; height: 30px; border-radius: 50%; border: 3px solid rgba(255,255,255,0.8); display: flex; align-items: center; justify-content: center; color: #020617; font-weight: 900; font-size: 12px; box-shadow: 0 0 15px rgba(34, 211, 238, 0.4); text-shadow: 0 0 5px rgba(255,255,255,0.5)">1¢</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

export default function MapView() {
  const [deals, setDeals] = useState<any[]>([]);
  const [center, setCenter] = useState<[number, number]>([37.7749, -122.4194]); // SF Default

  useEffect(() => {
    // Real-time listener for deals
    const q = query(collection(db, 'deals'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const dealsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDeals(dealsData);
    });

    // Try to get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setCenter([pos.coords.latitude, pos.coords.longitude]),
        (err) => console.log("Location denied", err)
      );
    }

    return unsubscribe;
  }, []);

  return (
    <div className="h-[calc(100vh-64px-64px)] sm:h-[calc(100vh-64px)] w-full relative overflow-hidden">
      <MapContainer center={center} zoom={13} className="z-0 h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapViewUpdater center={center} />
        
        {deals.map((deal) => (
          <Marker 
            key={deal.id} 
            position={[deal.lat, deal.lng]} 
            icon={PennyIcon}
          >
            <Popup className="glass-popup">
              <div className="p-4 bg-slate-900 text-white min-w-[220px] rounded-2xl border border-white/10 shadow-2xl">
                <div className="text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-1">Signal Detected</div>
                <h3 className="font-black text-xl leading-tight mb-2 uppercase tracking-tight">{deal.title}</h3>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl font-black text-white">$0.01</span>
                  <span className="text-xs text-slate-500 line-through font-bold">${deal.originalPrice}</span>
                </div>
                <div className="space-y-2 mb-4 border-t border-white/5 pt-3">
                  <p className="text-[10px] font-black text-slate-400 flex items-center gap-2 uppercase tracking-widest">
                    <Navigation size={14} className="text-cyan-400" /> {deal.store}
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                    {deal.storeAddress}
                  </p>
                </div>
                <button className="w-full py-3 bg-cyan-500 text-slate-900 rounded-xl text-xs font-black uppercase hover:opacity-90 transition-opacity shadow-lg shadow-cyan-500/20">
                  Target Destination
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Floating Controls */}
      <div className="absolute top-6 left-6 z-10 space-y-2">
         <div className="glass p-4 rounded-[2rem] border-white/10 flex items-center gap-4 shadow-2xl animate-in slide-in-from-left duration-500">
           <div className="w-12 h-12 bg-cyan-500/20 rounded-2xl flex items-center justify-center text-cyan-400 shadow-inner">
             <MapPin size={24} />
           </div>
           <div>
             <h4 className="text-sm font-black uppercase tracking-tight">Active Radar</h4>
             <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{deals.length} Sells Targeted</p>
           </div>
         </div>
      </div>

      <div className="absolute bottom-6 right-6 z-10 flex flex-col gap-3">
        <button 
          onClick={() => {
            navigator.geolocation.getCurrentPosition((pos) => setCenter([pos.coords.latitude, pos.coords.longitude]));
          }}
          className="p-5 glass rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all group"
        >
          <Navigation size={26} className="text-cyan-400 group-hover:accent-glow transition-all" />
        </button>
        <div className="glass p-4 rounded-2xl shadow-2xl border-l-4 border-amber-500 max-w-[200px]">
          <div className="flex items-center gap-2 mb-1">
             <Info size={16} className="text-amber-400" />
             <span className="text-[10px] font-black uppercase text-amber-400 tracking-widest">Pro Tip</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
            Scan items at the station. Shelf tags rarely update for 1¢ items.
          </p>
        </div>
      </div>
    </div>
  );
}

function MapViewUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}
