import React, { useState } from 'react';
import { Layout, Lightbulb, ClipboardList, Hammer, Rocket, ChevronRight } from 'lucide-react';

const BeehiveDashboard = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState('backlog');

  const tickets = [
    { id: '042', title: 'Advisor Report Overlay', status: 'In-Flight', priority: 'High' },
    { id: '043', title: 'GreenStack Eyes Calibration', status: 'In-Flight', priority: 'Medium' },
    { id: '045', title: 'Barcode Scaling Engine', status: 'Backlog', priority: 'High' },
    { id: '046', title: 'ServiceNow "Runaway" Easter Egg', status: 'Backlog', priority: 'Low' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-12 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-black italic text-emerald-500 uppercase tracking-tighter">The Beehive</h1>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-[0.3em]">Project Backlog & Strategy Hub</p>
        </div>
        <button onClick={onBack} className="px-6 py-2 bg-slate-900 border border-slate-700 rounded-xl text-[10px] font-black uppercase hover:bg-slate-800 transition-all">
          Back to Live Ops
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Column 1: Active Tickets */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList className="text-emerald-500" size={20} />
            <h2 className="text-sm font-black uppercase tracking-widest italic">Work Load (Current Sprints)</h2>
          </div>
          
          <div className="grid gap-4">
            {tickets.map(ticket => (
              <div key={ticket.id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex justify-between items-center group hover:border-emerald-500/50 transition-all">
                <div className="flex items-center gap-4">
                  <div className="text-[10px] font-black bg-slate-950 px-3 py-1 rounded border border-slate-800 text-slate-500">#{ticket.id}</div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-200">{ticket.title}</h3>
                    <span className="text-[9px] uppercase font-black text-emerald-500/60 tracking-widest">{ticket.status}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-[8px] font-black px-2 py-1 rounded border uppercase ${ticket.priority === 'High' ? 'border-red-500/50 text-red-500' : 'border-slate-700 text-slate-500'}`}>
                    {ticket.priority}
                  </span>
                  <ChevronRight size={16} className="text-slate-700 group-hover:text-emerald-500 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: Brainstorming Sandbox */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="text-amber-400" size={20} />
            <h2 className="text-sm font-black uppercase tracking-widest italic">The Drafting Table</h2>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl h-full flex flex-col gap-6">
            <div className="space-y-2">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Idea Scratchpad</h4>
              <textarea 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-400 h-40 outline-none focus:border-amber-500/50 transition-all"
                placeholder="Drop a new Chindogu idea or hardware tweak here..."
              />
            </div>

            <div className="space-y-4">
               <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Strategy Nuggets</h4>
               <div className="bg-amber-500/5 border border-amber-500/20 p-4 rounded-xl text-[11px] text-amber-200/70 italic leading-relaxed">
                 "Next Step: Use Gemini to analyze the barcode dowel tilt for 1:1 plant scale."
               </div>
               <div className="bg-blue-500/5 border border-blue-500/20 p-4 rounded-xl text-[11px] text-blue-200/70 italic leading-relaxed">
                 "Idea: Make the 'Admin' button run away if pH is out of spec."
               </div>
            </div>

            <button className="mt-auto w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black uppercase text-xs tracking-widest transition-all shadow-lg shadow-emerald-900/20">
              Commit Ideas to Backlog
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BeehiveDashboard;