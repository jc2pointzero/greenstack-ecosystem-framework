// src/components/NutrientDashboard.jsx
// TICKET #038: Multi-Media Nutrient & pH Tracking
// TICKET #038.1: Zone-Sync Hotfix

import React, { useState, useEffect } from 'react';
import { Activity, Save, Edit2 } from 'lucide-react';
import { db } from './firebaseConfig.js';
import { doc, updateDoc } from 'firebase/firestore';

const NutrientDashboard = ({ data, zoneId }) => {
  // [ANCHOR: NUTRIENT_STATE]
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [vals, setVals] = useState({
    ph: data?.nutrients?.ph || 5.8,
    ppm: data?.nutrients?.ppm || 0,
    resTemp: data?.nutrients?.resTemp || 68
  });

  // Hotfix: Sync state when switching zones
  useEffect(() => {
    setVals({
      ph: data?.nutrients?.ph || 5.8,
      ppm: data?.nutrients?.ppm || 0,
      resTemp: data?.nutrients?.resTemp || 68
    });
    setIsEditing(false);
  }, [zoneId, data?.nutrients]);

  const saveNutrients = async () => {
    setLoading(true);
    try {
      const zoneRef = doc(db, "zones", zoneId);
      await updateDoc(zoneRef, {
        "nutrients": {
          ...vals,
          lastUpdated: new Date().toISOString()
        }
      });
      setIsEditing(false);
    } catch (err) {
      console.error("🚨 TICKET #038 FAILED:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl mt-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Activity size={16} className="text-emerald-500" />
          <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Nutrient Profile</h2>
        </div>
        <button onClick={() => isEditing ? saveNutrients() : setIsEditing(true)} className="text-slate-500 hover:text-white transition-colors">
          {isEditing ? <Save size={14} className="text-emerald-500" /> : <Edit2 size={14} />}
        </button>
      </div>

      {/* [ANCHOR: NUTRIENT_GRID] */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/50 text-center">
          <span className="text-[8px] font-black text-slate-500 uppercase block mb-1">pH</span>
          {isEditing ? (
            <input type="number" step="0.1" value={vals.ph} onChange={(e) => setVals({...vals, ph: parseFloat(e.target.value)})} className="bg-slate-800 text-white text-center w-full rounded border border-slate-700 text-lg font-black" />
          ) : (
            <p className={`text-xl font-black ${vals.ph < 5.5 || vals.ph > 6.5 ? 'text-red-500' : 'text-emerald-400'}`}>{vals.ph?.toFixed(1) || '5.8'}</p>
          )}
        </div>

        <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/50 text-center">
          <span className="text-[8px] font-black text-slate-500 uppercase block mb-1">PPM</span>
          {isEditing ? (
            <input type="number" value={vals.ppm} onChange={(e) => setVals({...vals, ppm: parseInt(e.target.value)})} className="bg-slate-800 text-white text-center w-full rounded border border-slate-700 text-lg font-black" />
          ) : (
            <p className="text-xl font-black text-blue-400">{vals.ppm || '0'}</p>
          )}
        </div>

        <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/50 text-center">
          <span className="text-[8px] font-black text-slate-500 uppercase block mb-1">Res Temp</span>
          {isEditing ? (
            <input type="number" value={vals.resTemp} onChange={(e) => setVals({...vals, resTemp: parseFloat(e.target.value)})} className="bg-slate-800 text-white text-center w-full rounded border border-slate-700 text-lg font-black" />
          ) : (
            <p className={`text-xl font-black ${vals.resTemp > 72 ? 'text-amber-500' : 'text-emerald-400'}`}>{vals.resTemp?.toFixed(0) || '68'}°</p>
          )}
        </div>
      </div>
      
      {data?.mediaType && (
        <div className="mt-4 flex justify-center">
          <span className="text-[8px] font-black bg-slate-800 px-3 py-1 rounded-full text-slate-400 uppercase tracking-widest border border-slate-700">System: {data.mediaType}</span>
        </div>
      )}
    </div>
  );
};

export default NutrientDashboard;
