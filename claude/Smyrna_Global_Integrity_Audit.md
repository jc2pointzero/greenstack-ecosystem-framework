# Smyrna / GreenStack 3.0 — Global Integrity Audit
**Audited:** February 28, 2026  
**Scope:** Full system — App.jsx → hooks → GardenGrid → GridSlot → DraggablePlant  
**Workflows:** Planting, Moving, Deleting, Modal Detail

---

## 🔴 CRITICAL BUGS (Will Break at Runtime)

---

### BUG 1 — `placeAsset` and `deleteAsset` are MISSING from `useGardenManager`
**Severity:** CRITICAL — App will crash on deploy and on delete  
**File:** `src/hooks/useGardenManager.js` (export) / `src/App.jsx` (consumer)

`App.jsx` destructures these two functions from the hook:
```js
const { gridData, dimensions, moveAsset, placeAsset, deleteAsset, envData, loading } = useGardenManager(activeZone);
```
But `useGardenManager` only exports:
```js
return { gridData, envData, dimensions, moveAsset, loading };
```
`placeAsset` and `deleteAsset` are `undefined`. This means:

- **Planting workflow is dead.** `handleSlotClick` calls `await placeAsset(coordId, plantingSeed)` — this will throw `TypeError: placeAsset is not a function`.
- **Delete workflow is dead.** `PlantDetailModal` calls `onDelete((coord) => deleteAsset(selectedAssetId, coord))` — `deleteAsset` is `undefined`, so the nuke button silently fails or crashes.

**Fix — Add both functions to `useGardenManager.js`:**

```js
import { doc, onSnapshot, runTransaction, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';

// PLACE ASSET: Creates the asset document and registers it in the zone layout
const placeAsset = async (coord, seed) => {
  const zoneRef = doc(db, "zones", initialZoneId);
  const newAssetId = `asset_${Date.now()}`;
  const assetRef = doc(db, "assets", newAssetId);

  try {
    await runTransaction(db, async (transaction) => {
      const zoneDoc = await transaction.get(zoneRef);
      if (!zoneDoc.exists()) throw "Zone does not exist!";

      const currentLayout = { ...zoneDoc.data().layout };
      if (currentLayout[coord]) throw "Slot already occupied!";

      currentLayout[coord] = newAssetId;

      transaction.update(zoneRef, { layout: currentLayout });
      transaction.set(assetRef, {
        name: seed.name || seed.strain,
        strain: seed.strain || seed.name,
        coord: coord,
        zone: initialZoneId,
        plantedAt: new Date().toISOString(),
        floweringDate: null,
        notes: seed.notes || '',
      });
    });
    console.log(`Planted ${newAssetId} at ${coord}`);
    return true;
  } catch (error) {
    console.error("Place transaction failed:", error);
    return false;
  }
};

// DELETE ASSET: Removes asset doc and clears its slot in zone layout
const deleteAsset = async (assetId, coord) => {
  const zoneRef = doc(db, "zones", initialZoneId);
  const assetRef = doc(db, "assets", assetId);

  try {
    await runTransaction(db, async (transaction) => {
      const zoneDoc = await transaction.get(zoneRef);
      if (!zoneDoc.exists()) throw "Zone does not exist!";

      const currentLayout = { ...zoneDoc.data().layout };
      delete currentLayout[coord];

      transaction.update(zoneRef, { layout: currentLayout });
      transaction.delete(assetRef);
    });
    console.log(`Deleted ${assetId} from ${coord}`);
  } catch (error) {
    console.error("Delete transaction failed:", error);
  }
};

// Add both to the return object:
return { gridData, envData, dimensions, moveAsset, placeAsset, deleteAsset, loading };
```

---

### BUG 2 — `onDelete` prop signature mismatch in `PlantDetailModal`
**Severity:** CRITICAL — Delete button will call the wrong function shape  
**File:** `src/App.jsx` (line ~52) vs `src/components/PlantDetailModal.jsx`

`App.jsx` passes:
```jsx
onDelete={(coord) => deleteAsset(selectedAssetId, coord)}
```
But `PlantDetailModal` calls it as:
```js
onClick={() => onDelete(plant.coord)}
```
This is actually correct in isolation — `onDelete` receives `coord` and internally calls `deleteAsset(selectedAssetId, coord)`. **However**, there is a sequencing gap: after `deleteAsset` succeeds, `selectedAssetId` is not cleared. The modal will remain open showing a deleted plant. You need to close the modal on success.

**Fix in `App.jsx`:**
```jsx
onDelete={async (coord) => {
  await deleteAsset(selectedAssetId, coord);
  setSelectedAssetId(null); // Close modal after delete
}}
```

---

## 🟠 HIGH-SEVERITY ISSUES

---

### ISSUE 3 — `DndContext` and slot `onClick` will collision-fire together
**Severity:** HIGH — Every drag-end fires both the move handler AND the click/select handler  
**Files:** `GardenGrid.jsx`, `GridSlot.jsx`, `DraggablePlant.jsx`

When a user finishes a drag, dnd-kit fires `onDragEnd`. But the `pointerup` event that ends the drag also bubbles up and triggers the `onClick` on `GridSlot`, which calls `onSelectAsset`. This means every move also opens `PlantDetailModal`.

The architecture of `DraggablePlant` is actually correct — it separates the drag handle (`div` with `{...listeners}`) from the click target (`button` with `onClick`). The problem is that `GridSlot`'s own `onClick` is not guarded against drag-end events.

**Fix in `GardenGrid.jsx` — Track drag state and block clicks:**
```jsx
import { DndContext, closestCenter } from '@dnd-kit/core';
import { useState } from 'react';

const GardenGrid = ({ layout, rows, cols, onMove, onSelectAsset, assets }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = () => setIsDragging(true);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const sourceCoord = active.data.current.coord;
      onMove(active.id, sourceCoord, over.id);
    }
    // Delay clearing so the click event that fires simultaneously gets blocked
    setTimeout(() => setIsDragging(false), 50);
  };

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {/* Pass isDragging down to GridSlot */}
      ...
      <GridSlot isDragging={isDragging} ... />
    </DndContext>
  );
};
```

**Fix in `GridSlot.jsx`:**
```jsx
const GridSlot = ({ id, assetId, assetNickname, onSelect, isDragging }) => {
  const handleClick = (e) => {
    if (isDragging) return; // Block click if drag just ended
    if (e) e.stopPropagation();
    if (typeof onSelect === 'function') onSelect(assetId, id);
  };
  ...
};
```

---

### ISSUE 4 — `moveAsset` in `useGardenManager` does NOT update the asset's `coord` field correctly for occupied-slot swaps
**Severity:** HIGH — Moving a plant onto an occupied slot silently overwrites the displaced plant  
**File:** `src/hooks/useGardenManager.js`

The current `moveAsset` logic:
```js
delete currentLayout[sourceCoord];
currentLayout[targetCoord] = assetId;
```
If `targetCoord` is already occupied, the displaced asset disappears from the grid visually (its layout entry is gone) but its Firestore `assets` document still has `coord: targetCoord`. The data is now inconsistent. If you add a swap/block logic, occupied slots should either be blocked or perform a swap.

**Fix — Reject moves to occupied slots (simplest safe approach):**
```js
const moveAsset = async (assetId, sourceCoord, targetCoord) => {
  const zoneRef = doc(db, "zones", initialZoneId);
  const assetRef = doc(db, "assets", assetId);

  try {
    await runTransaction(db, async (transaction) => {
      const zoneDoc = await transaction.get(zoneRef);
      if (!zoneDoc.exists()) throw "Zone does not exist!";

      const currentLayout = { ...zoneDoc.data().layout };

      // Guard: block move if target is occupied
      if (currentLayout[targetCoord] && currentLayout[targetCoord] !== assetId) {
        console.warn(`Slot ${targetCoord} is occupied. Move blocked.`);
        return;
      }

      delete currentLayout[sourceCoord];
      currentLayout[targetCoord] = assetId;

      transaction.update(zoneRef, { layout: currentLayout });
      transaction.update(assetRef, { coord: targetCoord });
    });
  } catch (error) {
    console.error("Move transaction failed:", error);
  }
};
```

---

### ISSUE 5 — `useTransplant` does not update the asset's `coord` or `zone` fields
**Severity:** HIGH — Cross-zone moves leave the `assets` document with stale `coord` and `zone`  
**File:** `src/hooks/useTransplant.js`

After a transplant, the zone layouts are correctly updated, but the individual `assets/{assetId}` document still has the old `coord` and `zone`. `PlantDetailModal` reads from `assets/{assetId}` directly, so it will show the wrong zone and coordinate after a transplant.

**Fix:**
```js
import { doc, runTransaction, updateDoc } from 'firebase/firestore';

const transplantAsset = async (assetId, sourceZone, sourceCoord, targetZone, targetCoord) => {
  const sourceRef = doc(db, "zones", sourceZone);
  const targetRef = doc(db, "zones", targetZone);
  const assetRef = doc(db, "assets", assetId); // ADD THIS

  try {
    await runTransaction(db, async (transaction) => {
      const sDoc = await transaction.get(sourceRef);
      const tDoc = await transaction.get(targetRef);
      if (!sDoc.exists() || !tDoc.exists()) throw "Zone(s) missing!";

      const sLayout = { ...sDoc.data().layout };
      const tLayout = { ...tDoc.data().layout };
      delete sLayout[sourceCoord];
      tLayout[targetCoord] = assetId;

      transaction.update(sourceRef, { layout: sLayout });
      transaction.update(targetRef, { layout: tLayout });
      transaction.update(assetRef, { coord: targetCoord, zone: targetZone }); // ADD THIS
    });
  } catch (e) {
    console.error("Transplant failed:", e);
  }
};
```

---

## 🟡 MEDIUM ISSUES

---

### ISSUE 6 — `placeAsset` success check is fragile
**File:** `src/App.jsx`

```js
const success = await placeAsset(coordId, plantingSeed);
if (success) setPlantingSeed(null);
```
Once `placeAsset` is implemented (Bug 1 fix), it must return `true` on success and `false` on failure for this gate to work. Ensure your implementation returns a boolean (the fix in Bug 1 above does this correctly).

---

### ISSUE 7 — `GardenGrid` receives `zoneId` prop but never uses it
**File:** `src/components/GardenGrid.jsx`

`App.jsx` passes `zoneId={activeZone}` to `GardenGrid`, but `GardenGrid` doesn't declare or use it. Not a crash, but it's dead weight and could cause confusion if someone tries to build cross-zone drop support inside `GardenGrid`.

**Fix:** Remove `zoneId` from the `GardenGrid` call in `App.jsx` unless cross-zone DnD is planned at the grid level (in which case, wire it up explicitly).

---

### ISSUE 8 — `AssetGallery` and `ImageUploader` are not wired into any view
**Files:** `src/components/AssetGallery.jsx`, `src/components/ImageUploader.jsx`

These components exist in the file tree but are not imported or used anywhere in `App.jsx` or `AdminPanel.jsx`. They are orphaned. Either integrate them or remove them to prevent confusion.

---

### ISSUE 9 — `SnapshotGallery` receives `zoneId` — verify it's used inside
**File:** `src/components/SnapshotGallery.jsx`

`App.jsx` passes `zoneId={activeZone}` to `SnapshotGallery`. If `SnapshotGallery` fetches snapshots without filtering by `zoneId`, switching zones will show snapshots from the wrong zone. Confirm the internal Firestore query includes a `where("zoneId", "==", zoneId)` clause.

---

### ISSUE 10 — `SeedBank` queries `seed_bank` collection but `AdminPanel` injects to `seedbank`
**Files:** `src/components/SeedBank.jsx` (line 20), `src/views/AdminPanel.jsx` (line 42)

`SeedBank.jsx`:
```js
const q = query(collection(db, "seed_bank"), orderBy("name"));
```
`AdminPanel.jsx` (Universal Injector, `syncMode` default):
```jsx
<option value="seedbank">Vault: Seeds</option>
```
This injects to a `seedbank` collection, but reads come from `seed_bank`. **These are different Firestore collections.** Seeds injected via Admin will never appear in the Seed Bank UI.

**Fix:** Align them to the same collection name. Choose one — `seed_bank` is recommended since the query already uses it. Update the Admin `option` value to `seed_bank`.

---

## 🟢 ARCHITECTURE NOTES (Low Risk, Good to Know)

- **`useGardenManager` is zone-scoped correctly.** The `initialZoneId` param and zone-switching via `setActiveZone` in `App.jsx` are correctly wired. Switching zones re-runs the `useEffect` and resubscribes the Firestore listener.
- **Drag handle isolation in `DraggablePlant` is well-designed.** Separating `{...listeners}` from the click `button` prevents the most common dnd-kit pointer event conflict. This pattern should be preserved.
- **`useTransplant` is not currently wired into any UI.** No component calls `transplantAsset`. It's ready infrastructure — just not connected. Fine if cross-zone transplant is a future feature.
- **`GridSlot` double-fires `onSelect`.** The slot's own `onClick` calls `onSelect(assetId, id)` and `DraggablePlant` also calls `onSelect()` from its button. These are intentionally separate paths (slot click vs plant icon click), but they both do the same thing. Not a bug, just worth being aware of.

---

## Summary Table

| # | Severity | File(s) | Issue |
|---|----------|---------|-------|
| 1 | 🔴 CRITICAL | `useGardenManager.js` | `placeAsset` + `deleteAsset` missing from exports |
| 2 | 🔴 CRITICAL | `App.jsx` | Modal doesn't close after delete |
| 3 | 🟠 HIGH | `GardenGrid.jsx`, `GridSlot.jsx` | DnD drag-end fires onClick simultaneously |
| 4 | 🟠 HIGH | `useGardenManager.js` | Occupied slot move silently corrupts data |
| 5 | 🟠 HIGH | `useTransplant.js` | Asset doc not updated after transplant |
| 6 | 🟡 MEDIUM | `App.jsx` | `placeAsset` success gate needs boolean return |
| 7 | 🟡 MEDIUM | `GardenGrid.jsx` | `zoneId` prop passed but unused |
| 8 | 🟡 MEDIUM | `AssetGallery`, `ImageUploader` | Orphaned components |
| 9 | 🟡 MEDIUM | `SnapshotGallery.jsx` | Verify `zoneId` filter in Firestore query |
| 10 | 🟡 MEDIUM | `SeedBank.jsx` + `AdminPanel.jsx` | Collection name mismatch: `seed_bank` vs `seedbank` |

**Priority order for fixes:** Bug 1 → Bug 10 → Bug 2 → Issue 3 → Issue 4 → Issue 5
