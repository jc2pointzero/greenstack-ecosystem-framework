import { useState, useEffect, useCallback } from 'react';
import { db } from '../firebase/firebaseConfig.js';
import { doc, onSnapshot, runTransaction, deleteField } from 'firebase/firestore';

export const useGardenManager = (initialZoneId = 'fantasy_island') => {
  const [gridData, setGridData] = useState({});
  const [envData, setEnvData] = useState({ temp: 0, humidity: 0, vpd: 0 });
  const [dimensions, setDimensions] = useState({ rows: 4, cols: 4 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!db) return setLoading(false);
    const zoneRef = doc(db, "zones", initialZoneId);
    return onSnapshot(zoneRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setGridData(data.layout || {});
        setEnvData(data.environment || {});
        setDimensions({ rows: data.rows || 4, cols: data.cols || 4 });
      }
      setLoading(false);
    });
  }, [initialZoneId]);

  const placeAsset = useCallback(async (coord, seed) => {
    if (!seed?.id) return false;
    const zoneRef = doc(db, "zones", initialZoneId);
    const newAssetId = `asset_${Date.now()}`;
    const assetRef = doc(db, "assets", newAssetId);
    const seedBankRef = doc(db, "seed_bank", seed.id);

    try {
      await runTransaction(db, async (transaction) => {
        const zoneDoc = await transaction.get(zoneRef);
        const seedDoc = await transaction.get(seedBankRef);
        
        const currentLayout = { ...zoneDoc.data().layout };
        if (currentLayout[coord]) throw "Slot occupied";

        // GHOST STOCK LOGIC: If quantity field is missing, we allow planting
        const stockData = seedDoc.exists() ? seedDoc.data() : null;
        const currentStock = stockData?.quantity ?? stockData?.count;

        // Only block if the field EXISTS and is 0. If missing, we bypass.
        if (currentStock !== undefined && currentStock <= 0) {
          throw `Out of stock: ${seed.id} is empty.`;
        }

        currentLayout[coord] = newAssetId;
        transaction.update(zoneRef, { layout: currentLayout });
        transaction.set(assetRef, {
          name: seed.name || seed.strain,
          strain: seed.strain || seed.name,
          coord: coord,
          zone: initialZoneId,
          plantedAt: new Date().toISOString(),
        });

        // Only decrement if the field actually exists in the Master Vault
        if (currentStock !== undefined) {
          transaction.update(seedBankRef, { quantity: currentStock - 1 });
        }
      });
      return true;
    } catch (e) {
      console.error("🚨 Planting Failed:", e);
      return false;
    }
  }, [initialZoneId]);

  const moveAsset = useCallback(async (assetId, sourceCoord, targetCoord) => {
    const zoneRef = doc(db, "zones", initialZoneId);
    const assetRef = doc(db, "assets", assetId);
    try {
      await runTransaction(db, async (transaction) => {
        const zoneDoc = await transaction.get(zoneRef);
        const currentLayout = { ...zoneDoc.data().layout };
        if (currentLayout[targetCoord]) return; 
        delete currentLayout[sourceCoord];
        currentLayout[targetCoord] = assetId;
        transaction.update(zoneRef, { layout: currentLayout });
        transaction.update(assetRef, { coord: targetCoord });
      });
    } catch (e) { console.error("Move failed:", e); }
  }, [initialZoneId]);

  const deleteAsset = useCallback(async (assetId, coord) => {
    const zoneRef = doc(db, "zones", initialZoneId);
    const assetRef = doc(db, "assets", assetId);
    try {
      await runTransaction(db, async (transaction) => {
        const zoneDoc = await transaction.get(zoneRef);
        const currentLayout = { ...zoneDoc.data().layout };
        delete currentLayout[coord];
        transaction.update(zoneRef, { layout: currentLayout });
        transaction.delete(assetRef);
      });
      return true;
    } catch (e) { return false; }
  }, [initialZoneId]);

  return { gridData, envData, dimensions, moveAsset, placeAsset, deleteAsset, loading };
};