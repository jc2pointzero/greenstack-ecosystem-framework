import React, { useState, useEffect } from 'react';
import { storage } from './firebaseConfig.js';
import { ref, listAll, getDownloadURL } from 'firebase/storage';
import { Image, Maximize2, Loader2 } from 'lucide-react';

const AssetGallery = ({ assetId }) => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(null);

  useEffect(() => {
    const fetchImages = async () => {
      setLoading(true);
      // For system overview (MotionEye), we look in a specific folder
      const folderPath = assetId === "SYSTEM" ? "assets/SYSTEM_OVERVIEW" : `assets/${assetId}`;
      const listRef = ref(storage, folderPath);
      
      try {
        const res = await listAll(listRef);
        const urls = await Promise.all(res.items.map(item => getDownloadURL(item)));
        // Sort by newest first (assuming timestamp in filename)
        setImages(urls.reverse());
      } catch (err) {
        console.error("Gallery fetch failed:", err);
      } finally {
        setLoading(false);
      }
    };

    if (assetId) fetchImages();
  }, [assetId]);

  if (loading) return (
    <div className="flex items-center justify-center p-8 text-slate-500 animate-pulse">
      <Loader2 className="animate-spin mr-2" size={16} />
      <span className="text-[10px] font-bold uppercase tracking-widest">Scanning Storage...</span>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Image size={14} className="text-emerald-500" />
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Growth History</h3>
      </div>

      {images.length === 0 ? (
        <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-xl p-8 text-center">
          <p className="text-[10px] text-slate-600 font-mono uppercase">No MotionEye snapshots found for this asset.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {images.map((url, idx) => (
            <div 
              key={idx} 
              className="group relative aspect-square bg-slate-800 rounded-xl overflow-hidden cursor-pointer border border-slate-700/50 hover:border-emerald-500/50 transition-all"
              onClick={() => setSelectedImg(url)}
            >
              <img src={url} alt="Growth" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Maximize2 className="text-white" size={20} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LIGHTBOX OVERLAY */}
      {selectedImg && (
        <div 
          className="fixed inset-0 z-[100] bg-slate-950/95 flex items-center justify-center p-4"
          onClick={() => setSelectedImg(null)}
        >
          <img src={selectedImg} alt="Enlarged View" className="max-w-full max-h-full rounded-2xl shadow-2xl border border-slate-800" />
          <p className="absolute bottom-8 text-[10px] text-slate-500 font-mono uppercase tracking-widest">Click anywhere to close</p>
        </div>
      )}
    </div>
  );
};

export default AssetGallery;
