import React, { useEffect, useState } from 'react';
import { db } from './firebaseConfig';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { X, Calendar, User, Check, Edit3, Flower, Trash2, StickyNote } from 'lucide-react';

/**
 * GreenStack 3.0 Plant Detail Modal
 * Path: src/components/PlantDetailModal.jsx
 * Updated: Restored Flowering Date, enabled date editing, and included Nuke button.
 */
const PlantDetailModal = ({ assetId, onClose, onDelete }) => {
  const [plant, setPlant] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    const fetchPlant = async () => {
      const docRef = doc(db, "assets", assetId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        setPlant(data);
        setEditData(data);
      }
    };
    if (assetId) fetchPlant();
  }, [assetId]);

  const handleSave = async () => {
    const docRef = doc(db, "assets", assetId);
    
    // Aligned update logic for 3.0 fields
    const updatedFields = {
      name: editData.name || editData.strain || '',
      notes: editData.notes || editData.breeder || '',
      plantedAt: editData.plantedAt,
      floweringDate: editData.floweringDate || null
    };

    try {
      await updateDoc(docRef, updatedFields);
      setPlant({ ...plant, ...updatedFields });
      setIsEditing(false);
    } catch (err) {
      console.error("Save failed:", err);
    }
  };

  if (!plant) return null;

  // Growth Age Calculation
  const age = Math.floor((new Date() - new Date(plant.plantedAt)) / (1000 * 60 * 60 * 24));

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <div className="flex-1">
            {isEditing ? (
              <input 
                className="w-full bg-slate-950 border border-emerald-500 rounded p-2 text-white font-black italic uppercase outline-none" 
                value={editData.name || editData.strain || ''} 
                onChange={(e) => setEditData({...editData, name: e.target.value})} 
              />
            ) : (
              <h2 className="text-2xl font-black text-emerald-400 italic uppercase tracking-tight">
                {plant.name || plant.strain}
              </h2>
            )}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full ml-4 transition-colors">
            <X size={20} className="text-slate-500" />
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          {/* Bio Data Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <StickyNote size={12} className="text-slate-500 mb-1"/>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Source/Notes</p>
              {isEditing ? (
                <input 
                  className="bg-slate-900 border border-slate-700 rounded text-xs p-1 w-full text-white outline-none focus:border-emerald-500" 
                  value={editData.notes || editData.breeder || ''} 
                  onChange={(e) => setEditData({...editData, notes: e.target.value})} 
                />
              ) : ( 
                <p className="text-sm font-bold text-slate-300 truncate">
                  {plant.notes || plant.breeder || 'N/A'}
                </p> 
              )}
            </div>
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <Calendar size={12} className="text-slate-500 mb-1"/>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Planted On</p>
              {isEditing ? (
                <input 
                  type="date" 
                  className="bg-slate-900 border border-slate-700 rounded text-[10px] p-1 w-full text-white outline-none focus:border-emerald-500" 
                  value={editData.plantedAt?.split('T')[0]} 
                  onChange={(e) => setEditData({...editData, plantedAt: new Date(e.target.value).toISOString()})} 
                />
              ) : ( 
                <p className="text-sm font-bold text-slate-300">
                  {new Date(plant.plantedAt).toLocaleDateString()}
                </p> 
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <Flower size={12} className="text-slate-500 mb-1"/>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Flower Date</p>
              {isEditing ? (
                <input 
                  type="date" 
                  className="bg-slate-900 border border-slate-700 rounded text-[10px] p-1 w-full text-white outline-none focus:border-emerald-500" 
                  value={editData.floweringDate || ''} 
                  onChange={(e) => setEditData({...editData, floweringDate: e.target.value})} 
                />
              ) : ( 
                <p className="text-sm font-bold text-slate-300">
                  {plant.floweringDate ? new Date(plant.floweringDate).toLocaleDateString() : 'VEGGING'}
                </p> 
              )}
            </div>
            <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20 text-center flex flex-col justify-center">
              <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Growth Age</p>
              <p className="text-2xl font-black text-white italic">{age} <span className="text-[10px] not-italic text-slate-500">DAYS</span></p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button 
              onClick={isEditing ? handleSave : () => setIsEditing(true)} 
              className={`flex-1 font-bold py-4 rounded-xl text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
                isEditing 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-500' 
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {isEditing ? <><Check size={14}/> Save Bio-Data</> : <><Edit3 size={14}/> Edit Details</>}
            </button>
            <button 
              onClick={() => onDelete(plant.coord)} 
              className="bg-red-500/10 text-red-500 border border-red-500/20 px-4 rounded-xl hover:bg-red-500 hover:text-white transition-all"
              title="Nuke Asset"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlantDetailModal;
