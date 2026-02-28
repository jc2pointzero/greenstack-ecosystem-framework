import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Sprout } from 'lucide-react';

const DraggablePlant = ({ id, coord, onSelect }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: id,
    data: { coord }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 100,
  } : undefined;

  return (
    <div ref={setNodeRef} style={style} className="relative flex flex-col items-center group">
      {/* SEPARATE CLICK TARGET */}
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        className="text-emerald-400 hover:scale-110 transition-transform p-2 outline-none cursor-pointer"
      >
        <Sprout size={32} />
      </button>

      {/* SEPARATE DRAG HANDLE (listeners) */}
      <div 
        {...listeners} 
        {...attributes}
        className="text-[9px] mt-1 font-mono text-slate-500 bg-slate-950/80 px-2 py-0.5 rounded-full cursor-grab active:cursor-grabbing border border-slate-800 group-hover:border-emerald-500/30 transition-colors"
      >
        {coord}
      </div>
    </div>
  );
};

export default DraggablePlant;