/* ============================================================
   storage.js — autoguardado en IndexedDB, copias rotativas,
   backups JSON y asociaciones de PDF por planta.
   · Sesión "ligera" en 'sessions'; fotos/capturas/imagen PDF en el
     almacén 'assets' (solo se escribe lo nuevo, no todo cada vez).
   · 'latest_autosave' + 2 copias rotativas (cada ≥5 min).
   ============================================================ */
const DB_NAME = 'ArchFieldAppDB_v14';      // se mantiene el nombre para conservar datos existentes
const DB_VERSION = 2;
const STORE_NAME = 'sessions';
const ASSET_STORE = 'assets';
const ASSOC_STORE = 'pdfassoc';
const SNAP_KEYS = ['latest_autosave', 'snapshot_1', 'snapshot_2'];
const SNAPSHOT_EVERY_MS = 5 * 60 * 1000;
let autosaveTimeout = null;
let scheduledDownloadTimer = null;
let dbPromise = null;
let lastSnapshotAt = 0;
let saveInFlight = false, saveQueued = false;
let recoveryKey = 'latest_autosave';
const persistedPids = new Set();

function openBackupDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
        if (!window.indexedDB) return reject(new Error("IndexedDB no disponible"));
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            [STORE_NAME, ASSET_STORE, ASSOC_STORE].forEach(n => { if (!db.objectStoreNames.contains(n)) db.createObjectStore(n); });
        };
        req.onsuccess = (e) => {
            const db = e.target.result;
            db.onversionchange = () => { db.close(); dbPromise = null; };
            resolve(db);
        };
        req.onerror = () => { dbPromise = null; reject(req.error); };
    });
    return dbPromise;
}
const idbReq = (req) => new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); });
const idbDone = (tx) => new Promise((res, rej) => { tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error || new Error('tx abortada')); });
async function idbGet(store, key) { const db = await openBackupDB(); return idbReq(db.transaction(store, 'readonly').objectStore(store).get(key)); }

// ---------- Serialización ----------
function cleanPdfLayer(p) {
    if (!p) return null;
    const o = {};
    for (const k in p) if (!k.startsWith('_')) o[k] = p[k];   // fuera _imgObj, _ready... (no clonables)
    return o;
}
function ensurePid(o) { if (!o.pid) o.pid = uid(); return o.pid; }

// slim=false → todo inline (backup JSON). slim=true → archivos pesados por referencia (autoguardado).
function buildSession(slim) {
    const assets = new Map();
    const cleanFloors = {};
    Object.keys(floorsData).forEach(fid => {
        const f = floorsData[fid];
        const espacios = (f.espacios || []).map(e => {
            const c = { ...e };
            c.fotos = (e.fotos || []).map(ph => {
                const pid = ensurePid(ph);
                if (!slim) return { ...ph };
                if (ph.b64) assets.set(pid, ph.b64);
                return { ...ph, b64: null };
            });
            return c;
        });
        const capturas = (f.capturas || []).map(c => {
            const pid = ensurePid(c);
            if (slim && c.b64) assets.set(pid, c.b64);
            return { pid, name: c.name, timestamp: c.timestamp, b64: slim ? null : c.b64 };
        });
        let pdfLayer = cleanPdfLayer(f.pdfLayer);
        if (pdfLayer && slim && pdfLayer.imgDataUrl) {
            if (!f.pdfLayer.pid) f.pdfLayer.pid = uid();
            pdfLayer.pid = f.pdfLayer.pid;
            assets.set(pdfLayer.pid, pdfLayer.imgDataUrl);
            pdfLayer.imgDataUrl = null;
        }
        cleanFloors[fid] = {
            id: f.id, nombre: f.nombre, espacios,
            anotaciones: f.anotaciones || [],
            csvVisible: f.csvVisible !== false,
            pdfLayer, capturas
        };
    });
    const payload = {
        version: APP_VERSION,
        savedAt: new Date().toISOString(),
        user: currentSessionUser.name,
        currentFloorId,
        floorsData: cleanFloors
    };
    return { payload, assets };
}
function serializeSessionPayload() { return buildSession(false).payload; }

function payloadPids(payload) {
    const s = new Set();
    Object.values(payload.floorsData || {}).forEach(f => {
        (f.espacios || []).forEach(e => (e.fotos || []).forEach(p => p.pid && s.add(p.pid)));
        (f.capturas || []).forEach(c => c.pid && s.add(c.pid));
        if (f.pdfLayer && f.pdfLayer.pid) s.add(f.pdfLayer.pid);
    });
    return s;
}

// ---------- Autoguardado ----------
function setAutosaveUI(state, text) {
    const dot = document.getElementById('autosaveDot');
    const lbl = document.getElementById('autosaveLabel');
    const cls = { pending: 'bg-amber-400 animate-pulse', ok: 'bg-emerald-400', error: 'bg-red-500' }[state];
    if (dot) dot.className = `w-2 h-2 rounded-full ${cls}`;
    if (lbl && text) lbl.textContent = text;
}

function scheduleAutosave() {
    if (Object.keys(floorsData).length === 0) return;
    setAutosaveUI('pending');
    clearTimeout(autosaveTimeout);
    autosaveTimeout = setTimeout(saveSessionToIndexedDB, 1500);
}

async function saveSessionToIndexedDB() {
    if (Object.keys(floorsData).length === 0) return;
    if (saveInFlight) { saveQueued = true; return; }
    saveInFlight = true;
    try {
        const db = await openBackupDB();
        const { payload, assets } = buildSession(true);

        // 1) archivos nuevos (solo los que aún no están guardados)
        const fresh = [...assets].filter(([pid]) => !persistedPids.has(pid));
        if (fresh.length) {
            const tx = db.transaction(ASSET_STORE, 'readwrite');
            fresh.forEach(([pid, data]) => tx.objectStore(ASSET_STORE).put(data, pid));
            await idbDone(tx);
            fresh.forEach(([pid]) => persistedPids.add(pid));
        }

        // 2) copias rotativas (la del arranque conserva la sesión anterior)
        const now = Date.now();
        let rotated = false;
        if (now - lastSnapshotAt > SNAPSHOT_EVERY_MS) {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            const st = tx.objectStore(STORE_NAME);
            const [latest, snap1] = await Promise.all([idbReq(st.get('latest_autosave')), idbReq(st.get('snapshot_1'))]);
            if (snap1) st.put(snap1, 'snapshot_2');
            if (latest) st.put(latest, 'snapshot_1');
            await idbDone(tx);
            lastSnapshotAt = now;
            rotated = true;
        }

        // 3) sesión actual
        const tx2 = db.transaction(STORE_NAME, 'readwrite');
        tx2.objectStore(STORE_NAME).put(payload, 'latest_autosave');
        await idbDone(tx2);

        // 4) limpieza de archivos huérfanos (solo al rotar)
        if (rotated) await cleanOrphanAssets(db, payload);

        const timeStr = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        setAutosaveUI('ok', `Guardado ${timeStr}`);
        const info = document.getElementById('backupLastSavedInfo');
        if (info) info.textContent = `Último guardado automático: Hoy a las ${timeStr} (${Object.keys(floorsData).length} planta/s)`;
    } catch (err) {
        console.warn("Autoguardado fallido:", err);
        setAutosaveUI('error', 'Error al guardar');
        if (!saveSessionToIndexedDB._warned) {
            saveSessionToIndexedDB._warned = true;
            showToast('⚠️ No se pudo autoguardar (' + (err && err.name ? err.name : 'error') + '). Descarga una copia de seguridad manual.', { type: 'error', duration: 9000 });
        }
    } finally {
        saveInFlight = false;
        if (saveQueued) { saveQueued = false; scheduleAutosave(); }
    }
}

async function cleanOrphanAssets(db, currentPayload) {
    const keep = payloadPids(currentPayload);
    const st = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME);
    for (const k of ['snapshot_1', 'snapshot_2']) {
        const p = await idbReq(st.get(k));
        if (p) payloadPids(p).forEach(x => keep.add(x));
    }
    const tx = db.transaction(ASSET_STORE, 'readwrite');
    const as = tx.objectStore(ASSET_STORE);
    const keys = await idbReq(as.getAllKeys());
    keys.forEach(k => { if (!keep.has(k)) { as.delete(k); persistedPids.delete(k); } });
    await idbDone(tx);
}

// ---------- Recuperación ----------
function isValidPayload(p) {
    return p && typeof p === 'object' && p.floorsData && typeof p.floorsData === 'object' && Object.keys(p.floorsData).length > 0;
}
async function findRecoverable() {
    for (const k of SNAP_KEYS) {
        try {
            const p = await idbGet(STORE_NAME, k);
            if (isValidPayload(p)) return { key: k, payload: p };
        } catch (e) { /* probar la siguiente copia */ }
    }
    return null;
}

async function hydratePayload(payload) {
    let missing = 0;
    const jobs = [];
    const want = (obj, field) => {
        if (obj && obj.pid && !obj[field]) jobs.push(idbGet(ASSET_STORE, obj.pid).then(d => { if (d) { obj[field] = d; persistedPids.add(obj.pid); } else missing++; }));
        else if (obj && obj.pid && obj[field]) persistedPids.add(obj.pid);
    };
    Object.values(payload.floorsData).forEach(f => {
        (f.espacios || []).forEach(e => (e.fotos || []).forEach(p => want(p, 'b64')));
        (f.capturas || []).forEach(c => want(c, 'b64'));
        if (f.pdfLayer) want(f.pdfLayer, 'imgDataUrl');
    });
    await Promise.all(jobs);
    Object.values(payload.floorsData).forEach(f => {
        (f.espacios || []).forEach(e => { e.fotos = (e.fotos || []).filter(p => p.b64); });
        f.capturas = (f.capturas || []).filter(c => c.b64);
        if (f.pdfLayer && !f.pdfLayer.imgDataUrl) f.pdfLayer = null;
    });
    return missing;
}

function migratePayload(p) {
    p.floorsData = p.floorsData || {};
    Object.values(p.floorsData).forEach(f => {
        f.espacios = f.espacios || [];
        f.anotaciones = f.anotaciones || [];
        f.capturas = f.capturas || [];
    });
    p.version = APP_VERSION;
    return p;
}

async function checkPreviousAutosave() {
    try {
        const found = await findRecoverable();
        if (!found) return;
        recoveryKey = found.key;
        const saved = found.payload;
        const d = new Date(saved.savedAt);
        const fechaStr = d.toLocaleDateString('es-ES') + ' ' + d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        const nombres = Object.values(saved.floorsData).map(f => f.nombre).join(', ');
        const extra = found.key === 'latest_autosave' ? '' : ' [copia anterior]';
        document.getElementById('recoveryBannerText').textContent = `Copia automática encontrada (${fechaStr})${extra}: ${nombres}`;
        document.getElementById('recoveryBanner').classList.remove('hidden');
    } catch (e) { console.warn(e); }
}

async function restoreFromIndexedDB() {
    try {
        let payload = await idbGet(STORE_NAME, recoveryKey);
        if (!isValidPayload(payload)) { const f = await findRecoverable(); payload = f && f.payload; }
        if (!isValidPayload(payload)) throw new Error('No hay ninguna copia válida.');
        migratePayload(payload);
        const missing = await hydratePayload(payload);
        applyRestoredPayload(payload);
        document.getElementById('recoveryBanner').classList.add('hidden');
        if (missing) alert(`Sesión restaurada. ${missing} archivo(s) (foto/captura/PDF) no se pudieron recuperar.`);
    } catch (e) {
        alert("Error: no se pudo restaurar la sesión: " + e.message);
    }
}

function dismissRecoveryBanner() {
    document.getElementById('recoveryBanner').classList.add('hidden');
}

function applyRestoredPayload(payload) {
    floorsData = payload.floorsData || {};
    Object.values(floorsData).forEach(floor => {
        if (floor.csvVisible === undefined) floor.csvVisible = true;
        if (floor.pdfLayer) savePdfAssociationByFloorName(floor.nombre, floor.pdfLayer);
        if (Array.isArray(floor.espacios)) {
            floor.espacios.forEach(esp => {
                esp.equipamiento = sanitizeEquipMap(esp.equipamiento);
                if (esp._initial && esp._initial.equipamiento) {
                    esp._initial.equipamiento = sanitizeEquipMap(esp._initial.equipamiento);
                }
            });
        }
        if (floor.capturas && floor.capturas.length > 0) {
            floor.capturas.forEach(cap => {
                if (cap.b64 && !cap.blob) {
                    try {   // una captura corrupta no debe abortar la restauración del resto
                        cap.blob = dataURLtoBlob(cap.b64);
                        cap.file = new File([cap.blob], cap.name, { type: 'image/jpeg' });
                    } catch (err) { console.warn('Captura ilegible:', cap.name, err); }
                }
            });
        }
    });
    const keys = Object.keys(floorsData);
    if (keys.length > 0) {
        const targetId = (payload.currentFloorId && floorsData[payload.currentFloorId]) ? payload.currentFloorId : keys[0];
        updateFloorSelectorUI(targetId);
    }
}

// ---------- Backups manuales ----------
function openBackupModal() { document.getElementById('backupModal').classList.remove('hidden'); }
function closeBackupModal() { document.getElementById('backupModal').classList.add('hidden'); }

function downloadSessionBackupJSON() {
    if (Object.keys(floorsData).length === 0) {
        alert("No hay datos cargados para respaldar.");
        return;
    }
    const payload = serializeSessionPayload();
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const fecha = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 16);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Backup_Campo_ARCH_${fecha}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

function handleBackupRestoreFile(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const parsed = JSON.parse(e.target.result);
            if (!parsed.floorsData) throw new Error("El archivo no es un backup válido de ARCH.");
            migratePayload(parsed);
            applyRestoredPayload(parsed);
            saveSessionToIndexedDB();
            closeBackupModal();
            alert("¡Copia de seguridad restaurada correctamente!");
        } catch (err) {
            alert("Error al restaurar el backup: " + err.message);
        }
    };
    reader.readAsText(file);
}

function setAutoBackupInterval(minutesStr) {
    const mins = parseInt(minutesStr, 10) || 0;
    localStorage.setItem('arch_autobackup_mins', mins);
    clearInterval(scheduledDownloadTimer);
    if (mins > 0) {
        scheduledDownloadTimer = setInterval(() => {
            if (Object.keys(floorsData).length > 0) downloadSessionBackupJSON();
        }, mins * 60 * 1000);
    }
}

// ---------- Asociación PDF ↔ planta (antes en localStorage, con cuota de ~5 MB) ----------
const PDF_ASSOC_LEGACY_KEY = 'arch_pdf_floor_associations_v1';
let pdfAssocCache = {};

async function initPdfAssocStore() {
    try {
        const db = await openBackupDB();
        const st = db.transaction(ASSOC_STORE, 'readonly').objectStore(ASSOC_STORE);
        const keys = await idbReq(st.getAllKeys());
        const vals = await idbReq(st.getAll());
        keys.forEach((k, i) => { pdfAssocCache[k] = vals[i]; });
        // migración desde localStorage
        const legacyKey = PDF_ASSOC_LEGACY_KEY;
        const raw = localStorage.getItem(legacyKey);
        if (raw) {
            const legacy = JSON.parse(raw || '{}');
            for (const [name, rec] of Object.entries(legacy)) {
                if (!pdfAssocCache[name]) { pdfAssocCache[name] = rec; idbPutBg(ASSOC_STORE, name, rec); }
            }
            localStorage.removeItem(legacyKey);
        }
    } catch (e) { console.warn('Asociaciones PDF: usando solo memoria', e); }
}
function idbPutBg(store, key, val) {
    openBackupDB().then(db => { const tx = db.transaction(store, 'readwrite'); tx.objectStore(store).put(val, key); return idbDone(tx); }).catch(e => console.warn(e));
}
function idbDeleteBg(store, key) {
    openBackupDB().then(db => { const tx = db.transaction(store, 'readwrite'); tx.objectStore(store).delete(key); return idbDone(tx); }).catch(e => console.warn(e));
}
function getPdfAssociationsMap() { return pdfAssocCache; }
function savePdfAssociationByFloorName(floorName, pdfLayer) {
    if (!floorName || !pdfLayer || !pdfLayer.imgDataUrl) return;
    const rec = {
        name: pdfLayer.name, pageNum: pdfLayer.pageNum, imgDataUrl: pdfLayer.imgDataUrl,
        imgWidth: pdfLayer.imgWidth, imgHeight: pdfLayer.imgHeight,
        opacity: pdfLayer.opacity !== undefined ? pdfLayer.opacity : 0.65,
        visible: pdfLayer.visible !== false,
        transform: pdfLayer.transform ? { ...pdfLayer.transform } : null
    };
    pdfAssocCache[floorName] = rec;
    idbPutBg(ASSOC_STORE, floorName, rec);
}
function getSavedPdfAssociationByFloorName(floorName) {
    if (!floorName) return null;
    const e = pdfAssocCache[floorName];
    return e ? { ...e, transform: e.transform ? { ...e.transform } : null } : null;
}
function removePdfAssociationByFloorName(floorName) {
    if (!floorName || !pdfAssocCache[floorName]) return;
    delete pdfAssocCache[floorName];
    idbDeleteBg(ASSOC_STORE, floorName);
}
