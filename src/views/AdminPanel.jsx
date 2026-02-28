import React, { useState, useEffect } from 'react';
import { db } from '../firebase/firebaseConfig';
import { doc, setDoc, collection, onSnapshot, deleteDoc } from 'firebase/firestore';
import { Database, Upload, ArrowLeft, Sprout, Server, Trash2, Package } from 'lucide-react';
import SeedbankManager from '../components/admin/SeedbankManager.jsx';

const AdminPanel = ({ onBack }) => {
  const [jsonData, setJsonData] = useState(null);
  const [fileName, setFileName] = useState("");
  const [syncMode, setSyncMode] = useState('seedbank'); // seedbank, supplies, or snapshots
  const [inventory, setInventory] = useState([]);
  const [nodeConfig, setNodeConfig] = useState({ id: '', ip: '192.168.1.170', port: '' });
  const [savedNodes, setSavedNodes] = useState([]);

  useEffect(() => {
    const unsubNodes = onSnapshot(collection(db, "nodes"), (snap) => {
      setSavedNodes(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubSupplies = onSnapshot(collection(db, "supplies"), (snap) => {
      setInventory(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => { unsubNodes(); unsubSupplies(); };
  }, []);

  const processFile = (file) => {
    if (!file || !file.name.endsWith('.json')) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => setJsonData(JSON.parse(e.target.result));
    reader.readAsText(file);
  };

  const handleUniversalSync = async () => {
    if (!jsonData) return;
    for (const item of jsonData) {
      const id = item.id || `item_${Math.random().toString(36).substr(2, 5)}`;
      await setDoc(doc(db, syncMode, id), item);
    }
    setJsonData(null);
    setFileName("");
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8 pb-32">
      <header className="flex justify-between items-center border-b border-slate-800 pb-6">
        <h2 className="text-4xl font-black text-emerald-500 italic uppercase tracking-tighter">Admin Hub</h2>
        <button onClick={onBack} className="bg-slate-900 border border-slate-800 text-slate-400 px-6 py-2 rounded-xl text-xs font-black uppercase hover:text-white transition-all">
          <ArrowLeft size={14} className="inline mr-2" /> Exit Hub
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* UNIVERSAL INJECTOR */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase text-emerald-500 flex items-center gap-2"><Upload size={14}/> Universal Injector</h3>
            <select className="bg-slate-950 border border-slate-800 text-[10px] font-black uppercase p-2 rounded-lg text-white outline-none" value={syncMode} onChange={(e) => setSyncMode(e.target.value)}>
              <option value="seedbank">Vault: Seeds</option>
              <option value="supplies">Vault: Supplies</option>
              <option value="snapshots">Vault: Snaps</option>
            </select>
          </div>
          <div className="border-2 border-dashed border-slate-800 rounded-2xl p-10 text-center relative hover:bg-slate-950/50 transition-all">
            <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => processFile(e.target.files[0])} />
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{jsonData ? `LOADED: ${fileName}` : `Drop JSON to Inject`}</p>
          </div>
          {jsonData && <button onClick={handleUniversalSync} className="w-full bg-emerald-600 py-3 rounded-xl text-[10px] font-black uppercase shadow-lg">Authorize Injection</button>}
        </div>

        {/* NODE MANAGER */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-xs font-black uppercase text-emerald-500 flex items-center gap-2"><Server size={14}/> Node Manager</h3>
          <div className="space-y-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
            {savedNodes.map(node => (
              <div key={node.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center group transition-colors hover:border-slate-700">
                <span className="text-[10px] font-mono text-slate-400"><b className="text-white uppercase tracking-tighter">{node.id}</b> | Port {node.port}</span>
                <button onClick={() => deleteDoc(doc(db, "nodes", node.id))} className="text-red-500 hover:bg-red-500/10 p-1 rounded transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={14}/></button>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
             <input value={nodeConfig.id} placeholder="Zone ID" className="bg-black/50 border border-slate-800 p-2 rounded text-[10px] text-white outline-none font-mono" onChange={e => setNodeConfig({...nodeConfig, id: e.target.value})} />
             <input value={nodeConfig.port} placeholder="Port" className="bg-black/50 border border-slate-800 p-2 rounded text-[10px] text-white outline-none font-mono" onChange={e => setNodeConfig({...nodeConfig, port: e.target.value})} />
             <button onClick={() => { setDoc(doc(db, "nodes", nodeConfig.id), {ip: nodeConfig.ip, port: nodeConfig.port}); setNodeConfig({id: '', ip: '192.168.1.170', port: ''}); }} className="col-span-2 bg-slate-800 py-2 rounded text-[10px] font-black uppercase text-white hover:bg-slate-700 transition-colors">Link New Node</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <h3 className="text-xs font-black uppercase text-emerald-500 flex items-center gap-2 mb-4"><Sprout size={14}/> Seed Vault</h3>
          <SeedbankManager />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <h3 className="text-xs font-black uppercase text-blue-500 flex items-center gap-2 mb-4"><Package size={14}/> Supply Inventory</h3>
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {inventory.map(item => (
              <div key={item.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center group transition-all hover:border-blue-900/30">
                <div>
                  <p className="text-[11px] font-black uppercase text-white tracking-tighter">{item.name || item.id}</p>
                  <p className="text-[9px] text-slate-500 font-mono italic uppercase tracking-widest">{item.category} | {item.stock || 0} unit(s)</p>
                </div>
                <button onClick={() => deleteDoc(doc(db, "supplies", item.id))} className="opacity-0 group-hover:opacity-100 text-red-500 p-2 rounded-lg hover:bg-red-500/10 transition-all"><Trash2 size={16}/></button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;