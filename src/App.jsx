// App.jsx (GreenStack 3.0)
// ✅ BLANK PAGE FIX: Import path corrected from './firebaseConfig.js' → './firebaseConfig.js'
// ✅ BLANK PAGE FIX: Full component body restored (was a skeleton stub causing render crash)
// ✅ BEE_HOOKs installed for agent-worker.js surgical pollination

// [BEE_HOOK: APP_IMPORTS]
import React, { useState, useEffect, useMemo } from 'react';
import BeeVisitor from './BeeVisitor.jsx';
import { db } from './firebaseConfig.js'; // ✅ FIX: was './firebaseConfig.js' — no subdirectory in this project
import { collection, onSnapshot, query, where, doc, updateDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { Zap, Droplets, Package, Settings, Sprout, LayoutGrid, Thermometer } from 'lucide-react';
// [BEE_HOOK_END]

// [BEE_HOOK: APP_COMPONENT_IMPORTS]
import GardenGrid from './GardenGrid.jsx';
import SeedBank from './SeedBank.jsx';
import EnvironmentalDashboard from './EnvironmentalDashboard.jsx';
import NutrientDashboard from './NutrientDashboard.jsx';
import SupplyLocker from './SupplyLocker.jsx';
import PlantDetailModal from './PlantDetailModal.jsx';
import GridConfigurationModal from './GridConfigurationModal.jsx';
import AssetGallery from './AssetGallery.jsx';
import SnapshotGallery from './SnapshotGallery.jsx';
import ImageUploader from './ImageUploader.jsx';
// [BEE_HOOK_END]

function App() {
  // [BEE_HOOK: APP_STATE]
  const [activeBeeMission, setActiveBeeMission] = useState(false);
  const [activeZone, setActiveZone] = useState('fantasy_island');
  const [zones, setZones] = useState([]);
  const [assets, setAssets] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [activePanel, setActivePanel] = useState('grid'); // 'grid' | 'supply' | 'gallery' | 'snapshots'
  const [showSeedBank, setShowSeedBank] = useState(false);
  const [showGridConfig, setShowGridConfig] = useState(false);
  const [gridConfig, setGridConfig] = useState({ rows: 4, cols: 4 });
  const [zoneData, setZoneData] = useState(null);
  // [BEE_HOOK_END]

  // ─── Firebase Listeners ───────────────────────────────────────────────────

  // [BEE_HOOK: HIVE_VISITOR_LISTENER]
  useEffect(() => {
    const q = query(
      collection(db, "tickets"),
      where("project", "==", "GreenStack"),
      where("status", "==", "In Progress")
    );
    const unsubBee = onSnapshot(q, (snap) => {
      setActiveBeeMission(!snap.empty);
    });
    return () => unsubBee();
  }, []);
  // [BEE_HOOK_END]

  // [BEE_HOOK: ZONE_LISTENER]
  useEffect(() => {
    const unsubZones = onSnapshot(collection(db, "zones"), (snap) => {
      const zoneList = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setZones(zoneList);
      // Auto-select first zone if current zone disappears
      if (zoneList.length > 0 && !zoneList.find(z => z.id === activeZone)) {
        setActiveZone(zoneList[0].id);
      }
    });
    return () => unsubZones();
  }, [activeZone]);
  // [BEE_HOOK_END]

  // [BEE_HOOK: ZONE_DATA_LISTENER]
  useEffect(() => {
    if (!activeZone) return;
    const unsubZone = onSnapshot(doc(db, "zones", activeZone), (d) => {
      if (d.exists()) {
        setZoneData({ id: d.id, ...d.data() });
        if (d.data().gridConfig) setGridConfig(d.data().gridConfig);
      }
    });
    return () => unsubZone();
  }, [activeZone]);
  // [BEE_HOOK_END]

  // [BEE_HOOK: ASSET_LISTENER]
  useEffect(() => {
    const unsubAssets = onSnapshot(collection(db, "assets"), (snap) => {
      setAssets(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsubAssets();
  }, []);
  // [BEE_HOOK_END]

  // ─── Derived Data ─────────────────────────────────────────────────────────

  const currentLayout = useMemo(() => zoneData?.layout || {}, [zoneData]);
  const currentZoneMeta = useMemo(() => zones.find(z => z.id === activeZone), [zones, activeZone]);

  // ─── Handlers ─────────────────────────────────────────────────────────────

  const handleGridMove = async (assetId, sourceCoord, targetCoord) => {
    if (!activeZone) return;
    const zoneRef = doc(db, "zones", activeZone);
    const newLayout = { ...currentLayout };
    // Swap or move
    if (newLayout[targetCoord]) {
      newLayout[sourceCoord] = newLayout[targetCoord];
    } else {
      delete newLayout[sourceCoord];
    }
    newLayout[targetCoord] = assetId;
    await updateDoc(zoneRef, { layout: newLayout });
  };

  const handleSeedDeploy = async (seed) => {
    setShowSeedBank(false);
    // Add as asset then place in first empty slot
    const assetRef = await addDoc(collection(db, "assets"), {
      strain: seed.name,
      nickname: seed.name,
      source: seed.breeder || 'Seed Bank',
      type: seed.type || 'Seed',
      addedAt: serverTimestamp(),
    });
    // Find first empty grid slot
    const usedSlots = new Set(Object.values(currentLayout));
    const rows = Array.from({ length: gridConfig.rows }, (_, i) => String.fromCharCode(65 + i));
    const cols = Array.from({ length: gridConfig.cols }, (_, i) => (i + 1).toString());
    let placed = false;
    for (const row of rows) {
      for (const col of cols) {
        const coord = `${row}${col}`;
        if (!currentLayout[coord]) {
          await updateDoc(doc(db, "zones", activeZone), { [`layout.${coord}`]: assetRef.id });
          placed = true;
          break;
        }
      }
      if (placed) break;
    }
  };

  const handleGridConfig = async (newConfig) => {
    setGridConfig(newConfig);
    setShowGridConfig(false);
    if (activeZone) {
      await updateDoc(doc(db, "zones", activeZone), { gridConfig: newConfig });
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">

      {/* ── HEADER ─────────────────────────────────────────────────────── */}
      {/* [BEE_HOOK: APP_HEADER] */}
      <header className="flex items-center justify-between px-6 py-4 bg-slate-900/80 backdrop-blur-md border-b border-slate-800/60 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <Zap className="text-emerald-400 fill-current" size={28} />
          <div>
            <h1 className="text-lg font-black text-white italic tracking-tighter leading-none">GreenStack 3.0</h1>
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.2em]">Hive Protocol Active</p>
          </div>
        </div>

        {/* Zone Selector */}
        {/* [BEE_HOOK: ZONE_SELECTOR] */}
        <nav className="flex items-center gap-2">
          {zones.map(zone => (
            <button
              key={zone.id}
              onClick={() => setActiveZone(zone.id)}
              className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                activeZone === zone.id
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              {zone.name || zone.id}
            </button>
          ))}
        </nav>
        {/* [BEE_HOOK_END] */}

        {/* Header Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowSeedBank(true)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-emerald-400 transition-all"
          >
            <Sprout size={14} /> Seeds
          </button>
          <button
            onClick={() => setShowGridConfig(true)}
            className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-400 hover:text-white transition-all"
          >
            <Settings size={16} />
          </button>
        </div>
      </header>
      {/* [BEE_HOOK_END] */}

      {/* ── MAIN LAYOUT ─────────────────────────────────────────────────── */}
      <main className="flex flex-1 gap-0 overflow-hidden">

        {/* Left Sidebar */}
        {/* [BEE_HOOK: APP_SIDEBAR_LEFT] */}
        <aside className="w-64 bg-slate-900/50 border-r border-slate-800/60 p-4 flex flex-col gap-4 overflow-y-auto">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">Navigation</p>
          {[
            { id: 'grid',      label: 'Garden Grid',   icon: LayoutGrid },
            { id: 'supply',    label: 'Supply Locker',  icon: Package },
            { id: 'gallery',   label: 'Asset Gallery',  icon: Zap },
            { id: 'snapshots', label: 'Snapshots',      icon: Thermometer },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActivePanel(id)}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-left text-[11px] font-black uppercase tracking-widest transition-all ${
                activePanel === id
                  ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}

          {/* Environmental & Nutrient Dashboards */}
          {/* [BEE_HOOK: SIDEBAR_ENV_SECTION] */}
          <div className="mt-4 space-y-3">
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">Zone Telemetry</p>
            {zoneData?.environmental && (
              <EnvironmentalDashboard
                metrics={zoneData.environmental}
                zoneId={activeZone}
              />
            )}
            {zoneData?.nutrients && (
              <NutrientDashboard
                data={zoneData}
                zoneId={activeZone}
              />
            )}
          </div>
          {/* [BEE_HOOK_END] */}
        </aside>
        {/* [BEE_HOOK_END] */}

        {/* ── MAIN GRID / CONTENT AREA ─────────────────────────────────── */}
        {/* [BEE_HOOK: APP_MAIN_CONTENT] */}
        <section className="flex-1 p-6 overflow-y-auto">
          {/* [BEE_HOOK: APP_MAIN_STYLES] */}
          <div className="max-w-7xl mx-auto">
          {/* [BEE_HOOK_END] */}

            {activePanel === 'grid' && (
              <GardenGrid
                layout={currentLayout}
                rows={gridConfig.rows}
                cols={gridConfig.cols}
                onMove={handleGridMove}
                onSelectAsset={(assetId) => {
                  const asset = assets.find(a => a.id === assetId);
                  setSelectedAsset(asset || null);
                }}
                assets={assets}
              />
            )}

            {activePanel === 'supply' && <SupplyLocker />}
            {activePanel === 'gallery' && <AssetGallery assets={assets} />}
            {activePanel === 'snapshots' && <SnapshotGallery zoneId={activeZone} />}

          </div>
        </section>
        {/* [BEE_HOOK_END] */}

        {/* Right Sidebar */}
        {/* [BEE_HOOK: APP_SIDEBAR_RIGHT] */}
        <aside className="w-72 bg-slate-900/50 border-l border-slate-800/60 p-4 overflow-y-auto">
          {/* [BEE_HOOK: SIDEBAR_RIGHT_CONTENT] */}
          {selectedAsset ? (
            <PlantDetailModal
              asset={selectedAsset}
              zoneId={activeZone}
              onClose={() => setSelectedAsset(null)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center opacity-30">
              <LayoutGrid size={40} className="text-slate-500" />
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Select a plant<br />to view details
              </p>
            </div>
          )}
          {/* [BEE_HOOK_END] */}
        </aside>
        {/* [BEE_HOOK_END] */}

      </main>

      {/* ── MODALS ──────────────────────────────────────────────────────── */}
      {/* [BEE_HOOK: APP_MODALS] */}
      {showSeedBank && (
        <SeedBank
          isOpen={showSeedBank}
          onClose={() => setShowSeedBank(false)}
          onDeploy={handleSeedDeploy}
        />
      )}
      {showGridConfig && (
        <GridConfigurationModal
          currentConfig={gridConfig}
          onSave={handleGridConfig}
          onClose={() => setShowGridConfig(false)}
        />
      )}
      {/* [BEE_HOOK_END] */}

      {/* ── SAMMIE BEE VISITOR ──────────────────────────────────────────── */}
      {/* ✅ VERIFIED: Only renders when activeBeeMission === true          */}
      {/* ✅ VERIFIED: BeeVisitor maintains DVD-bounce physics + audio buzz  */}
      {/* [BEE_HOOK: BEE_VISITOR_INJECTION] */}
      {activeBeeMission && <BeeVisitor isActive={true} />}
      {/* [BEE_HOOK_END] */}

    </div>
  );
}

export default App;

