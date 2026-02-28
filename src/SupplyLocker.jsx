import React, { useState, useEffect } from 'react';
import { db } from './firebaseConfig.js';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Package, AlertTriangle, Droplets, Bug, Activity, Box, Database } from 'lucide-react';

/**
 * GreenStack 3.0 Supply Locker Dashboard
 * Path: src/components/SupplyLocker.jsx
 */
const SupplyLocker = () => {
  const [supplies, setSupplies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen to the 'supplies' collection we are about to populate
    const q = query(collection(db, "supplies"), orderBy("category"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSupplies(items);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const categories = [...new Set(supplies.map(item => item.category))];

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'base nutrients': return <Droplets size={16} className="text-blue-400" />;
      case 'ipm': return <Bug size={16} className="text-orange-400" />;
      case 'microbial': return <Activity size={16} className="text-emerald-400" />;
      case 'additives': return <Database size={16} className="text-purple-400" />;
      default: return <Box size={16} className="text-slate-500" />;
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-mono animate-pulse">SCANNING LOCKER...</div>;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-full">
      <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
        <h2 className="text-lg font-black text-white italic flex items-center gap-2 uppercase tracking-tight">
          <Package className="text-emerald-500" size={20} /> Supply Locker
        </h2>
        <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-1 rounded">
          {supplies.length} SKUs
        </span>
      </div>

      <div className="p-6 overflow-y-auto custom-scrollbar space-y-8 flex-1">
        {categories.map(cat => (
          <div key={cat} className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              {getCategoryIcon(cat)}
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{cat}</h3>
            </div>
            
            <div className="grid grid-cols-1 gap-2">
              {supplies.filter(item => item.category === cat).map(item => (
                <div 
                  key={item.id} 
                  className="bg-slate-950/50 border border-slate-800 p-3 rounded-xl flex justify-between items-center group hover:border-slate-700 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-slate-200 truncate">{item.name}</h4>
                    <p className="text-[10px] text-slate-500 italic truncate">{item.notes}</p>
                  </div>
                  
                  <div className="text-right ml-4">
                    <p className="text-[10px] font-mono text-emerald-500 font-bold uppercase">{item.unit}</p>
                    <p className="text-[8px] text-slate-600 uppercase font-black">Stock Unit</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {supplies.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-600 space-y-4">
            <AlertTriangle size={32} className="opacity-20" />
            <div className="text-center">
              <p className="text-xs font-mono uppercase italic">Locker Empty</p>
              <p className="text-[10px] mt-1">Run inventory.json Sync in Admin</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SupplyLocker;
