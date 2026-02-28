import { db } from '../firebase/firebaseConfig';
import { doc, runTransaction } from 'firebase/firestore';

/**
 * GreenStack 3.0 Transplant Hook
 * Path: src/hooks/useTransplant.jsx
 * Handles moving assets between two different Firestore documents (Zones).
 */
export const useTransplant = () => {
  const transplantAsset = async (assetId, sourceZone, sourceCoord, targetZone, targetCoord) => {
    const sourceRef = doc(db, "zones", sourceZone);
    const targetRef = doc(db, "zones", targetZone);

    try {
      await runTransaction(db, async (transaction) => {
        const sDoc = await transaction.get(sourceRef);
        const tDoc = await transaction.get(targetRef);

        if (!sDoc.exists() || !tDoc.exists()) throw "One or both zones do not exist!";

        const sLayout = { ...sDoc.data().layout };
        const tLayout = { ...tDoc.data().layout };

        // 1. Remove from source
        delete sLayout[sourceCoord];
        
        // 2. Add to target
        tLayout[targetCoord] = assetId;

        // 3. Update both documents atomically
        transaction.update(sourceRef, { layout: sLayout });
        transaction.update(targetRef, { layout: tLayout });
      });
      console.log(`Transplant successful: ${assetId} moved to ${targetZone}`);
    } catch (e) {
      console.error("Transplant failed: ", e);
    }
  };

  return { transplantAsset };
};