import React, { useState, useEffect } from 'react';
import { db } from './firebaseConfig';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { X, Droplets, Trash2, Edit3, Check, Box, Bug, Activity } from 'lucide-react';

/**
 * GreenStack 3.0 Supply Locker Management
 * Path: src/components/SupplyLockerModal.jsx
 */
const SupplyLockerModal = ({ isOpen, onClose }) => {
  const [supplies, setSupplies] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    const q = query(collection(db, "supplies"), orderBy("category"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSupplies(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [isOpen]);

  const handleUpdate = async (id) => {
    try {
      await updateDoc(doc(db, "supplies", id), editData);
      setEditingId(null);
    } catch (err) {
      console.error("Update failed:", err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("☢️ NUKE SUPPLY? This cannot be undone.")) {
      try {
        await deleteDoc(doc(db, "supplies", id));
      } catch (err) {
        console.error("Delete failed:", err);
      }
    }
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'base nutrients': return <Droplets size={16} className="text-blue-400" />;
      case 'ipm': return <Bug size={16} className="text-orange-400" />;
      case 'microbial': return <Activity size={16} className="text-emerald-400" />;
      default: return <Box size={16} className="text-slate-500" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[60] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div className="flex items-center gap-3">
            <Droplets className="text-emerald-400" size={24} />
            <h2 className="text-2xl font-black text-white italic uppercase tracking-tight">Supply Locker</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-4 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {supplies.map(item => (
              <div key={item.id} className="bg-slate-950 border border-slate-800 p-4 rounded-2xl group hover:border-emerald-500/30 transition-all">
                {editingId === item.id ? (
                  <div className="space-y-3 animate-in fade-in zoom-in-95">
                    <input 
                      className="w-full bg-slate-900 border border-emerald-500 rounded p-2 text-xs text-white uppercase font-bold" 
                      value={editData.name} 
                      onChange={e => setEditData({...editData, name: e.target.value})} 
                    />
                    <textarea 
                      className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-[10px] text-slate-400 h-16 resize-none" 
                      value={editData.notes} 
                      onChange={e => setEditData({...editData, notes: e.target.value})} 
                    />
                    <div className="flex gap-2">
                      <button onClick={() => handleUpdate(item.id)} className="flex-1 bg-emerald-600 p-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1">
                        <Check size={14}/> Save Changes
                      </button>
                      <button onClick={() => setEditingId(null)} className="flex-1 bg-slate-800 p-2 rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {getCategoryIcon(item.category)}
                        <h4 className="font-bold text-slate-200 truncate uppercase text-sm">{item.name}</h4>
                      </div>
                      <p className="text-[9px] font-black text-emerald-500/70 uppercase tracking-widest bg-emerald-500/5 inline-block px-2 py-0.5 rounded border border-emerald-500/10">
                        {item.category} // {item.unit}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-2 italic leading-relaxed">{item.notes}</p>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity ml-4">
                      <button onClick={() => { setEditingId(item.id); setEditData(item); }} className="p-2 bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-400 transition-colors">
                        <Edit3 size={14}/>
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="p-2 bg-red-900/10 rounded-lg text-red-500 hover:bg-red-500 hover:text-white transition-all">
                        <Trash2 size={14}/>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupplyLockerModal;
