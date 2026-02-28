import React, { useState, useEffect } from 'react';
import { db } from './firebaseConfig';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { X, Sprout, Search, Filter, Trash2, Edit3, Check } from 'lucide-react';

/**
 * GreenStack 3.0 Seed Bank with Management
 * Path: src/components/SeedBank.jsx
 */
// [BEE_HOOK: SEED_RECONCILE]
// The Bee will land here.
const SeedBank = ({ isOpen, onClose, onDeploy }) => {
  const [seeds, setSeeds] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    const q = query(collection(db, "seed_bank"), orderBy("name"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSeeds(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [isOpen]);

  const handleUpdate = async (id) => {
    try {
      await updateDoc(doc(db, "seed_bank", id), editData);
      setEditingId(null);
    } catch (err) {
      console.error("Seed update failed:", err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("☢️ DELETE GENETICS? This removes the seed from your library.")) {
      try {
        await deleteDoc(doc(db, "seed_bank", id));
      } catch (err) {
        console.error("Seed deletion failed:", err);
      }
    }
  };

  const filteredSeeds = seeds.filter(s => 
    s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.breeder?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[60] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <Sprout className="text-emerald-400" size={24} />
            <h2 className="text-2xl font-black text-white italic uppercase tracking-tight">Genetic Library</h2>
          </div>
          
          <div className="flex-1 w-full max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text"
              placeholder="SEARCH GENETICS..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs font-mono text-emerald-500 focus:border-emerald-500/50 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSeeds.map(seed => (
              <div key={seed.id} className="relative bg-slate-950 border border-slate-800 p-5 rounded-2xl group hover:border-emerald-500/30 transition-all flex flex-col justify-between h-full">
                {editingId === seed.id ? (
                  <div className="space-y-3 h-full flex flex-col justify-center">
                    <input 
                      className="w-full bg-slate-900 border border-emerald-500 rounded p-2 text-xs text-white font-black uppercase italic" 
                      value={editData.name} 
                      onChange={e => setEditData({...editData, name: e.target.value})} 
                    />
                    <input 
                      className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-[10px] text-slate-400" 
                      placeholder="Breeder/Source"
                      value={editData.breeder || ''} 
                      onChange={e => setEditData({...editData, breeder: e.target.value})} 
                    />
                    <div className="flex gap-2">
                      <button onClick={() => handleUpdate(seed.id)} className="flex-1 bg-emerald-600 p-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1"><Check size={14}/> Save</button>
                      <button onClick={() => setEditingId(null)} className="flex-1 bg-slate-800 p-2 rounded-lg text-[10px] font-black uppercase tracking-widest">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div className="bg-emerald-500/10 p-2 rounded-xl text-emerald-500 border border-emerald-500/20">
                          <Sprout size={20} />
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                          <button onClick={() => { setEditingId(seed.id); setEditData(seed); }} className="p-2 hover:text-emerald-400 text-slate-500 transition-colors">
                            <Edit3 size={16}/>
                          </button>
                          <button onClick={() => handleDelete(seed.id)} className="p-2 hover:text-red-500 text-slate-500 transition-colors">
                            <Trash2 size={16}/>
                          </button>
                        </div>
                      </div>
                      
                      <h3 className="font-black text-white italic uppercase tracking-tighter text-lg leading-none mb-1">{seed.name}</h3>
                      <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest opacity-60 mb-3">
                        {seed.breeder || 'Unknown Breeder'} // {seed.type || 'Seed'}
                      </p>
                      
                      {seed.notes && (
                        <p className="text-[11px] text-slate-500 italic mb-6 line-clamp-2">"{seed.notes}"</p>
                      )}
                    </div>
                    
                    <button 
                      onClick={() => onDeploy(seed)}
                      className="w-full bg-slate-900 border border-slate-800 text-emerald-400 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-emerald-600 hover:text-white transition-all shadow-inner"
                    >
                      Deploy to Grid
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeedBank;
