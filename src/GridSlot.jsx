import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import DraggablePlant from './DraggablePlant.jsx';

const GridSlot = ({ id, assetId, assetNickname, onSelect, isDragging }) => {
  const { setNodeRef, isOver } = useDroppable({ id: id });

  const handleClick = (e) => {
    if (isDragging) return; // BLOCK: Prevents detail modal from opening during a drag-end
    if (e) e.stopPropagation();
    if (typeof onSelect === 'function') {
      onSelect(assetId, id);
    }
  };

  return (
    <div
      ref={setNodeRef}
      onClick={handleClick}
      className={`
        relative aspect-square rounded-xl border-2 flex items-center justify-center
        transition-all duration-300 cursor-pointer overflow-hidden
        ${isOver 
          ? 'border-emerald-400 bg-emerald-900/40 shadow-[0_0_20px_rgba(52,211,153,0.4)] scale-95' 
          : 'border-slate-800 bg-slate-900/50 hover:border-slate-600 hover:bg-slate-800/80'}
      `}
    >
      <span className="absolute top-1.5 left-2 text-[8px] font-mono text-slate-600 uppercase tracking-tighter z-10">
        {id}
      </span>

      {assetId ? (
        <div className="flex flex-col items-center justify-center w-full h-full p-2 animate-in zoom-in duration-300">
          <DraggablePlant 
            id={assetId} 
            coord={id} 
            onSelect={() => !isDragging && onSelect(assetId, id)} 
          />
          <div className="absolute bottom-2 left-0 right-0 px-2 pointer-events-none">
            <span className="text-[9px] font-black text-emerald-400 bg-slate-950/90 py-0.5 rounded border border-emerald-900/30 block truncate text-center uppercase tracking-tighter">
              {assetNickname || assetId.slice(-4)}
            </span>
          </div>
        </div>
      ) : (
        <div className="w-2 h-2 rounded-full bg-slate-800 opacity-20" />
      )}
    </div>
  );
};

export default GridSlot;