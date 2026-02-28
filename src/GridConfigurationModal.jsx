import React, { useState, useEffect } from 'react';
import { db } from './firebaseConfig.js';
import { doc, getDoc, updateDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { X, Grid3X3, Save, ChevronUp, ChevronDown, Plus, Trash2, Bomb } from 'lucide-react';

const GridConfigurationModal = ({ isOpen, onClose, zoneId }) => {
  const [config, setConfig] = useState({ rows: 4, cols: 4 });
  const [newZoneName, setNewZoneName] = useState('');

  useEffect(() => {
    const fetchConfig = async () => {
      if (!zoneId) return;
      const snap = await getDoc(doc(db, "zones", zoneId));
      if (snap.exists()) setConfig({ rows: snap.data().rows || 4, cols: snap.data().cols || 4 });
    };
    if (isOpen) fetchConfig();
  }, [isOpen, zoneId]);

  const handleUpdate = async () => {
    await updateDoc(doc(db, "zones", zoneId), { rows: config.rows, cols: config.cols });
    onClose();
  };

  const handleAddZone = async () => {
    if (!newZoneName) return;
    const id = newZoneName.toLowerCase().replace(/\s+/g, '_');
    await setDoc(doc(db, "zones", id), { rows: 4, cols: 4, layout: {}, environment: { temp: 75, humidity: 50 } });
    setNewZoneName('');
    alert(`Zone ${id} created!`);
  };

  const handleNukeLayout = async () => {
    if (window.confirm(`Are you sure you want to clear the plant layout for ${zoneId}?`)) {
      await updateDoc(doc(db, "zones", zoneId), { layout: {} });
      onClose();
      window.location.reload();
    }
  };

  const handleDeleteZone = async () => {
    if (window.confirm(`Permanently delete the ${zoneId} configuration?`)) {
      await deleteDoc(doc(db, "zones", zoneId));
      onClose();
      window.location.reload();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[60] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-black text-emerald-400 italic flex items-center gap-2 uppercase"><Grid3X3 size={20} /> Zones</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={24}/></button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex justify-around items-center bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <div className="text-center">
              <span className="text-3xl font-black text-white">{config.rows}</span>
              <div className="flex gap-1 mt-2">
                <button onClick={() => setConfig(c => ({...c, rows: c.rows + 1}))} className="p-1 bg-slate-800 rounded text-emerald-500"><ChevronUp size={16}/></button>
                <button onClick={() => setConfig(c => ({...c, rows: Math.max(1, c.rows - 1)}))} className="p-1 bg-slate-800 rounded text-emerald-500"><ChevronDown size={16}/></button>
              </div>
            </div>
            <X size={12} className="text-slate-700" />
            <div className="text-center">
              <span className="text-3xl font-black text-white">{config.cols}</span>
              <div className="flex gap-1 mt-2">
                <button onClick={() => setConfig(c => ({...c, cols: c.cols + 1}))} className="p-1 bg-slate-800 rounded text-emerald-500"><ChevronUp size={16}/></button>
                <button onClick={() => setConfig(c => ({...c, cols: Math.max(1, c.cols - 1)}))} className="p-1 bg-slate-800 rounded text-emerald-500"><ChevronDown size={16}/></button>
              </div>
            </div>
          </div>

          <button onClick={handleUpdate} className="w-full bg-emerald-600 font-bold py-3 rounded-xl text-xs uppercase"><Save size={14} className="inline mr-2"/> Save Dimensions</button>

          <div className="pt-6 border-t border-slate-800 space-y-3">
             <p className="text-[10px] text-slate-500 uppercase font-bold text-center">Danger Zone</p>
             
             {/* DATA NUKE OPTION */}
             <button 
                onClick={handleNukeLayout} 
                className="w-full bg-orange-950/30 text-orange-500 border border-orange-900/50 py-2 rounded text-[10px] font-bold uppercase transition-colors hover:bg-orange-900/40"
             >
                <Bomb size={12} className="inline mr-2"/> Nuke Zone Layout
             </button>

             <div className="flex gap-2">
                <input className="flex-1 bg-slate-950 border border-slate-800 p-2 rounded text-xs text-white" placeholder="New Zone Name" value={newZoneName} onChange={e => setNewZoneName(e.target.value)} />
                <button onClick={handleAddZone} className="bg-slate-800 p-2 rounded text-emerald-500"><Plus size={20}/></button>
             </div>
             <button onClick={handleDeleteZone} className="w-full bg-red-950/30 text-red-500 border border-red-900/50 py-2 rounded text-[10px] font-bold uppercase transition-colors hover:bg-red-900/40">
                <Trash2 size={12} className="inline mr-2"/> Delete Entire Zone
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GridConfigurationModal;
