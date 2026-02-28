// src/components/EnvironmentalDashboard.jsx
// TICKET #043: Advisor Hook Integration
// TICKET #046: Report Persistence Logic (Historical Analysis)

import React, { useState, useEffect } from 'react';
import { Thermometer, Droplets, Wind, AlertTriangle, Fan, Settings, X, Save, Target, Activity } from 'lucide-react';
import { db } from './firebaseConfig.js';
import { doc, updateDoc, collection, addDoc } from 'firebase/firestore'; // TICKET #046: Imports Fixed

const EnvironmentalDashboard = ({ metrics, zoneId, onShowReport }) => {
  // [ANCHOR: STATE_MANAGEMENT]
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [localFan, setLocalFan] = useState(metrics?.controls?.fan || false);
  const [missionContext, setMissionContext] = useState(metrics?.missionContext || "");
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentTip, setCurrentTip] = useState("");

  const [tempLimits, setTempLimits] = useState({
    warning: metrics?.thresholds?.warning || 1.2,
    critical: metrics?.thresholds?.critical || 1.6
  });

  useEffect(() => {
    if (metrics?.controls?.fan !== undefined) setLocalFan(metrics.controls.fan);
    if (metrics?.thresholds) setTempLimits(metrics.thresholds);
    if (metrics?.missionContext !== undefined) setMissionContext(metrics.missionContext);
  }, [zoneId, metrics?.controls?.fan, metrics?.thresholds, metrics?.missionContext]);

  // [ANCHOR: CALCULATIONS]
  const tempF = parseFloat(metrics?.temp) || 0;
  const rh = parseFloat(metrics?.humidity) || 0;
  const tempC = (tempF - 32) * (5/9);
  const svp = 0.61078 * Math.exp((17.27 * tempC) / (tempC + 237.3));
  const vpdValue = svp * (1 - (rh / 100));

  const getVPDStatus = (val) => {
    if (val === 0) return { label: 'OFFLINE', color: 'text-slate-500', action: 'Verify Sensor' };
    if (val < 0.4) return { label: 'DAMP', color: 'text-blue-400', bg: 'bg-blue-900/20', action: 'Increase Exhaust Fan Speed' };
    if (val >= 0.8 && val <= tempLimits.warning) return { label: 'IDEAL', color: 'text-emerald-400', bg: 'bg-emerald-900/20', action: 'System Healthy' };
    if (val > tempLimits.warning && val <= tempLimits.critical) return { label: 'WARNING', color: 'text-amber-400', bg: 'bg-amber-900/20', action: 'Increase Humidity / Lower Temp' };
    return { label: 'CRITICAL', color: 'text-red-500', bg: 'bg-red-900/30', border: 'border-red-500/50', pulse: 'animate-pulse', action: 'URGENT: Lower Fan Speed / Pulse Humidifier' };
  };

  const status = getVPDStatus(vpdValue);

  // [ANCHOR: ACTIONS]
  const triggerAnalysis = async () => {
    const growTips = [
      "Silica makes stems stronger (and harder for bugs to chew).",
      "Blue light prevents stretch; Red light encourages reach.",
      "Valkyrie Protocol: DWC water bottles prevent root rot.",
      "VPD is high. Your plants are basically breathing through a straw.",
      "Worker Bee #1 is currently polishing the pixels...",
      "ServiceNow Alert: Submit button is running away. Catch it.",
      "Seedlings stretching? They aren't tall, they're just 'reaching for greatness'."
    ];
    
    setIsAnalyzing(true);
    setCurrentTip(growTips[Math.floor(Math.random() * growTips.length)]);

    // TICKET #046: Persist the Report to Firestore
    const reportPayload = {
      zoneId: zoneId,
      timestamp: new Date().toISOString(),
      metrics: { temp: tempF, rh: rh, vpd: vpdValue },
      mission: missionContext,
      advisorNotes: "Historical snapshot saved. Analysis triggered for current Mission Profile."
    };

    try {
      const reportsRef = collection(db, "reports");
      await addDoc(reportsRef, reportPayload);
      
      // Delay to allow the Chindogu tips to be read
      setTimeout(() => {
        setIsAnalyzing(false);
        if (onShowReport) onShowReport(); 
      }, 3500);
    } catch (err) {
      console.error("🚨 REPORT PERSISTENCE FAILED:", err);
      setIsAnalyzing(false);
    }
  };

  const toggleDevice = async (deviceKey) => {
    const newState = !localFan;
    setLocalFan(newState);
    try {
      const zoneRef = doc(db, "zones", zoneId);
      await updateDoc(zoneRef, { [`controls.${deviceKey}`]: newState });
    } catch (err) {
      setLocalFan(!newState);
    }
  };

  const saveSettings = async () => {
    setLoading(true);
    try {
      const zoneRef = doc(db, "zones", zoneId);
      await updateDoc(zoneRef, { 
        thresholds: tempLimits,
        missionContext: missionContext 
      });
      setShowModal(false);
    } catch (err) {
      console.error("🚨 SETTINGS SAVE FAILED:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Smyrna Live Ops</h2>
        <div className="flex gap-2">
          <button onClick={() => toggleDevice('fan')} className={`p-2 rounded-lg transition-all duration-300 ${localFan ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-slate-800 text-slate-500 hover:text-white'}`}>
            <Fan size={14} className={localFan ? 'animate-spin' : ''} style={localFan ? { animationDuration: '3s' } : {}} />
          </button>
          <button onClick={() => setShowModal(true)} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 transition-all">
            <Settings size={14} />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/50 text-center">
             <span className="text-[9px] font-bold uppercase text-slate-500 block mb-1 italic tracking-tighter">Temp</span>
             <p className="text-3xl font-black text-emerald-400">{tempF.toFixed(1)}°F</p>
          </div>
          <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/50 text-center">
             <span className="text-[9px] font-bold uppercase text-slate-500 block mb-1 italic tracking-tighter">RH %</span>
             <p className="text-3xl font-black text-blue-400">{rh.toFixed(1)}%</p>
          </div>
        </div>

        <div className={`${status.bg} ${status.border} ${status.pulse} p-4 rounded-xl border transition-all duration-500`}>
          <div className="flex justify-between items-center mb-1">
             <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">VPD (kPa)</span>
             <span className={`text-[8px] font-black px-2 py-0.5 rounded border uppercase ${status.color} ${status.border}`}>{status.label}</span>
          </div>
          <p className={`text-3xl font-black italic ${status.color}`}>{vpdValue.toFixed(2)}</p>
          <div className="mt-3 pt-3 border-t border-slate-800/40 flex items-start gap-2">
             <AlertTriangle size={12} className={`${status.color} mt-0.5`} />
             <p className={`text-[11px] font-bold ${status.color} leading-tight italic`}>{status.action}</p>
          </div>
          
          {/* [ANCHOR: ADVISOR_CARD_FOOTER] */}
          <button 
            onClick={triggerAnalysis}
            disabled={isAnalyzing}
            className={`mt-4 w-full py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex flex-col items-center justify-center gap-2 border shadow-lg ${
              isAnalyzing 
              ? 'bg-slate-800 border-amber-500/50 text-amber-500 animate-pulse' 
              : 'bg-slate-800 hover:bg-emerald-900/40 border-slate-700 hover:border-emerald-500/50 text-slate-400 hover:text-emerald-400'
            }`}
          >
            {isAnalyzing ? (
              <>
                <div className="flex items-center gap-2">
                  <Activity size={12} className="animate-spin" />
                  <span>Smyrna is Thinking...</span>
                </div>
                <span className="text-[8px] normal-case italic opacity-70 px-4 text-center mt-1">"{currentTip}"</span>
              </>
            ) : (
              <>
                <Activity size={12} />
                <span>Request Smyrna Health Check</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* [ANCHOR: SETTINGS_MODAL] */}
      {showModal && (
        <div className="absolute inset-0 z-50 bg-slate-950/95 backdrop-blur-md p-6 flex flex-col justify-center rounded-2xl border border-slate-700 shadow-2xl">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <Target size={14} className="text-emerald-500" />
              <h3 className="text-xs font-black text-white uppercase italic tracking-widest">Zone Mission Config</h3>
            </div>
            <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-white"><X size={18} /></button>
          </div>
          <div className="space-y-6">
            <div>
              <label className="text-[9px] font-black text-slate-500 uppercase block mb-2 tracking-widest italic">Advisor Mission Profile</label>
              <textarea value={missionContext} onChange={(e) => setMissionContext(e.target.value)} placeholder="e.g. Recovery Seedlings..." className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-[11px] text-slate-200 focus:border-emerald-500 outline-none transition-all h-24 resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[8px] font-black text-slate-500 uppercase block mb-2">Warning: {tempLimits.warning}</label>
                <input type="range" min="0.5" max="2.0" step="0.1" value={tempLimits.warning} onChange={(e) => setTempLimits({...tempLimits, warning: parseFloat(e.target.value)})} className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500" />
              </div>
              <div>
                <label className="text-[8px] font-black text-slate-500 uppercase block mb-2">Critical: {tempLimits.critical}</label>
                <input type="range" min="1.0" max="3.0" step="0.1" value={tempLimits.critical} onChange={(e) => setTempLimits({...tempLimits, critical: parseFloat(e.target.value)})} className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-500" />
              </div>
            </div>
            <button onClick={saveSettings} disabled={loading} className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-900/20">
              {loading ? 'Updating...' : <><Save size={14}/> Save Zone Profile</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnvironmentalDashboard;
