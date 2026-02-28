import React, { useState, useEffect } from 'react';
import { db } from './firebaseConfig';
import { collection, onSnapshot } from 'firebase/firestore';
import { Camera, Monitor } from 'lucide-react';

const SnapshotGallery = ({ zoneId = 'main_tent' }) => {
  const [nodes, setNodes] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "nodes"), (snapshot) => {
      const nodeMap = {};
      snapshot.docs.forEach(doc => nodeMap[doc.id] = doc.data());
      setNodes(nodeMap);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const currentNode = nodes[zoneId];
  const streamUrl = currentNode ? `http://${currentNode.ip}:${currentNode.port}` : null;

  if (loading) return <div className="aspect-video bg-slate-900 animate-pulse rounded-xl" />;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      <div className="p-3 bg-black/40 border-b border-slate-800 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Monitor size={14} className="text-emerald-500" />
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Live Eye: {zoneId.replace('_', ' ')}</span>
        </div>
        {streamUrl && <div className="h-2 w-2 rounded-full bg-red-600 animate-pulse" />}
      </div>

      <div className="relative aspect-video bg-black">
        {streamUrl ? (
          <img 
            key={streamUrl} 
            src={streamUrl} 
            alt="Live Stream" 
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = 'https://via.placeholder.com/640x360?text=NODE+OFFLINE'; }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-700 text-[10px] uppercase font-mono italic">
            <Camera size={40} className="mb-2 opacity-20" />
            No Node Configured
          </div>
        )}
      </div>
      
      <div className="p-3 bg-slate-950 text-[9px] font-mono text-slate-500 flex justify-between uppercase">
        <span>{currentNode?.ip || '0.0.0.0'}</span>
        <span>Port: {currentNode?.port || '----'}</span>
      </div>
    </div>
  );
};

export default SnapshotGallery;
