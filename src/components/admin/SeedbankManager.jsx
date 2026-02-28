import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/firebaseConfig'; // Verified relative path
import { collection, onSnapshot, updateDoc, doc, increment, addDoc, serverTimestamp } from 'firebase/firestore';
import { QRCodeCanvas } from 'qrcode.react';

const SeedbankManager = () => {
  const [seeds, setSeeds] = useState([]);
  const [printQueue, setPrintQueue] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "seedbank"), (snapshot) => {
      setSeeds(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const handlePopSeed = async (seed) => {
    if (seed.remaining_seeds <= 0) return alert("Vault Empty!");
    
    try {
      await updateDoc(doc(db, "seedbank", seed.id), {
        remaining_seeds: increment(-1)
      });

      const nextId = `GS-FI-${Math.floor(1000 + Math.random() * 9000)}`;
      const newPlant = {
        u_id: nextId,
        strain: seed.strain,
        status: "germinating",
        category: seed.category
      };

      await addDoc(collection(db, "plants"), {
        ...newPlant,
        updated_at: serverTimestamp()
      });

      setPrintQueue(prev => [...prev, newPlant]);
    } catch (err) {
      console.error("Error popping seed:", err);
    }
  };

  const handlePrint = () => {
    window.print();
    setPrintQueue([]);
  };

  return (
    <div className="p-6 bg-slate-900 text-white rounded-3xl border border-slate-800">
      <h2 className="text-2xl font-bold mb-6 italic uppercase tracking-tighter text-emerald-500">🏦 Smyrna Master Vault</h2>

      {/* SEED GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 no-print">
        {seeds.map(seed => (
          <div key={seed.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 uppercase italic">
                  {seed.category}
                </span>
                <span className="text-2xl font-black">{seed.remaining_seeds}</span>
              </div>
              <h3 className="font-bold text-lg leading-tight mb-1">{seed.strain}</h3>
              <p className="text-xs text-slate-400 mb-4">{seed.breeder}</p>
            </div>
            
            <button 
              onClick={() => handlePopSeed(seed)}
              className="w-full bg-emerald-600 py-2 rounded hover:bg-emerald-500 font-bold transition-all text-xs uppercase tracking-widest shadow-md"
            >
              🌱 POP SEED
            </button>
          </div>
        ))}
      </div>

      {/* PRINT QUEUE */}
      {printQueue.length > 0 && (
        <div className="mt-10 p-6 bg-white text-black rounded-lg shadow-2xl">
          <div className="flex justify-between items-center mb-4 border-b pb-2 no-print">
            <h2 className="text-xl font-bold uppercase tracking-tighter">🖨️ Label Queue ({printQueue.length})</h2>
            <button onClick={handlePrint} className="bg-blue-600 text-white px-4 py-1 rounded text-xs font-bold uppercase">PRINT ALL</button>
          </div>
          <div className="grid grid-cols-4 gap-4 print-grid">
            {printQueue.map((p, i) => (
              <div key={i} className="border p-2 flex flex-col items-center text-center">
                <QRCodeCanvas value={p.u_id} size={80} />
                <p className="text-[10px] font-bold mt-1 uppercase">{p.u_id}</p>
                <p className="text-[8px] leading-tight font-medium uppercase">{p.strain}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; color: black !important; padding: 0 !important; margin: 0 !important; }
          .print-grid { display: grid !important; grid-template-cols: repeat(4, 1fr) !important; gap: 10px !important; }
          .rounded-3xl, .bg-slate-900 { border: none !important; background: white !important; }
        }
      `}</style>
    </div>
  );
};

export default SeedbankManager;