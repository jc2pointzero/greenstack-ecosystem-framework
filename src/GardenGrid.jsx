import React, { useState } from 'react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import GridSlot from './GridSlot.jsx';

const GardenGrid = ({ layout = {}, rows = 4, cols = 4, onMove, onSelectAsset, assets = [] }) => {
  const [isDragging, setIsDragging] = useState(false); // Track drag state to block phantom clicks

  const rowLabels = Array.from({ length: rows }, (_, i) => String.fromCharCode(65 + i));
  const colLabels = Array.from({ length: cols }, (_, i) => (i + 1).toString());

  const handleDragStart = () => setIsDragging(true);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const sourceCoord = active.data.current.coord;
      onMove(active.id, sourceCoord, over.id);
    }
    // Delay clearing drag state to ensure the simultaneous click event is ignored
    setTimeout(() => setIsDragging(false), 50);
  };

  return (
    <DndContext 
      collisionDetection={closestCenter} 
      onDragStart={handleDragStart} 
      onDragEnd={handleDragEnd}
    >
      <div 
        className="grid gap-4 p-6 bg-slate-950/50 rounded-3xl border border-slate-800/50 shadow-2xl"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {rowLabels.map((row) =>
          colLabels.map((col) => {
            const coord = `${row}${col}`;
            const assetId = layout[coord];
            const assetData = assets.find(a => a.id === assetId);

            return (
              <GridSlot 
                key={coord} 
                id={coord} 
                assetId={assetId} 
                assetNickname={assetData?.nickname || assetData?.strain}
                onSelect={onSelectAsset}
                isDragging={isDragging} // Pass drag state to block clicks
              />
            );
          })
        )}
      </div>
    </DndContext>
  );
};

export default GardenGrid;