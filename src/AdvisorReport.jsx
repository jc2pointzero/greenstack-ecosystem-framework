// src/components/AdvisorReport.jsx
// TICKET #043: Advisor Report with Optical Calibration

import React from 'react';
import { X, CheckCircle, AlertCircle, Zap, ShieldCheck, Eye, Ruler } from 'lucide-react';

const AdvisorReport = ({ isOpen, onClose, zoneData }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full lg:w-[500px] bg-slate-950 border-l border-slate-800 z-[100] shadow-2xl animate-in slide-in-from-right duration-500 overflow-hidden flex flex-col">
      {/* [ANCHOR: REPORT_HEADER] */}
      <div className="p-6 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-emerald-500 font-black italic uppercase tracking-tighter text-2xl">Smyrna Health Report</h2>
          <p className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">Zone Analysis: Active</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 transition-colors">
          <X size={24} />
        </button>
      </div>

      {/* [ANCHOR: REPORT_BODY] */}
      <div className="p-8 space-y-8 overflow-y-auto flex-1">
        
        {/* Optical Calibration Section (The "Eyes") */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Eye size={12} className="text-blue-400" /> GreenStack Optical Calibration
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Ruler size={12} className="text-amber-500" />
                <span className="text-[9px] font-black text-slate-300 uppercase">Dowel Check</span>
              </div>
              <p className="text-[10px] text-slate-400 italic">"Dowel is visible but tilted 5°. Height data may be skewed."</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Zap size={12} className="text-blue-400" />
                <span className="text-[9px] font-black text-slate-300 uppercase">Angle Logic</span>
              </div>
              <p className="text-[10px] text-slate-400 italic">"Pivot camera 10° right to center the 'Burn Victim' group."</p>
            </div>
          </div>
        </div>

        {/* Biological Analysis Section */}
        <div className="bg-emerald-500/10 border border-emerald-500/30 p-5 rounded-2xl relative overflow-hidden">
          <ShieldCheck className="absolute -right-2 -bottom-2 text-emerald-500/10" size={100} />
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle size={16} className="text-emerald-500" />
            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest italic">Mission Progress: Survivor/Scout</span>
          </div>
          <p className="text-xs text-slate-200 leading-relaxed font-medium">
             "Seedlings are stabilizing. VPD of 1.0 is protecting the damaged leaf tissue. We are successfully preventing further 'Burn Victim' progression."
          </p>
        </div>

        {/* Action Items List */}
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Manual Interventions</h3>
          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <div className="w-5 h-5 bg-blue-500/20 rounded flex items-center justify-center shrink-0 mt-0.5 font-black text-[10px] text-blue-400 border border-blue-500/30">01</div>
              <p className="text-[11px] text-slate-300 font-bold uppercase italic tracking-wide">Adjust light height (Prevent further stretch)</p>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-5 h-5 bg-emerald-500/20 rounded flex items-center justify-center shrink-0 mt-0.5 font-black text-[10px] text-emerald-400 border border-emerald-500/30">02</div>
              <p className="text-[11px] text-slate-300 font-bold uppercase italic tracking-wide">Standardize pH to 5.8 (DWC Recovery)</p>
            </li>
          </ul>
        </div>
      </div>

      {/* [ANCHOR: REPORT_FOOTER] */}
      <div className="p-6 bg-slate-900 border-t border-slate-800 shrink-0">
        <button 
          onClick={onClose}
          className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-black uppercase text-[10px] tracking-[0.2em] transition-all"
        >
          Acknowledge & Close
        </button>
      </div>
    </div>
  );
};

export default AdvisorReport;