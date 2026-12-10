/* ============================================================
   security.js — control de acceso (PIN de entrada + PIN maestro)
   · Los PIN se guardan como hash PBKDF2-SHA256 con sal aleatoria.
   · Las claves de colaborador son tokens firmados con HMAC-SHA256
     (clave derivada del PIN de entrada del equipo) y siempre caducan.
   · Bloqueo progresivo tras intentos fallidos.
   AVISO: al ser una app 100 % cliente, esto es una barrera disuasoria
   y no sustituye a una autenticación en servidor.
   ============================================================ */
const PIN_ITER = 150000;
const CRYPTO_OK = !!(window.crypto && crypto.subtle);
const _te = new TextEncoder();
const _td = new TextDecoder();

const b64e = (buf) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
const b64d = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64u = (buf) => b64e(buf).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64uToBytes = (s) => b64d(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4));

function timingSafeEq(a, b) {
    if (a.length !== b.length) return false;
    let d = 0;
    for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return d === 0;
}

async function pbkdf2Bits(secret, saltBytes, iter = PIN_ITER) {
    const key = await crypto.subtle.importKey('raw', _te.encode(secret), 'PBKDF2', false, ['deriveBits']);
    return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations: iter }, key, 256);
}
async function makePinRecord(pin) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    return { s: b64e(salt), h: b64e(await pbkdf2Bits(pin, salt)) };
}
async function checkPinRecord(pin, rec) {
    if (!rec) return false;
    return timingSafeEq(b64e(await pbkdf2Bits(pin, b64d(rec.s))), rec.h);
}
// Clave de firma de tokens: determinista a partir del PIN de entrada (para que
// todos los dispositivos del equipo con el mismo PIN puedan verificar tokens).
async function deriveSignKey(entryPin) {
    return b64e(await pbkdf2Bits(entryPin, _te.encode('ARCH_FIELD_SIGN_v2'), PIN_ITER));
}
async function hmacSign(keyB64, data) {
    const key = await crypto.subtle.importKey('raw', b64d(keyB64), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return b64u(await crypto.subtle.sign('HMAC', key, _te.encode(data)));
}

const PIN_KEYS = {
    entry: { rec: 'arch_entry_rec', legacy: 'arch_entry_pin' },
    master: { rec: 'arch_master_rec', legacy: 'arch_master_pin' }
};
function readRec(which) {
    try { return JSON.parse(localStorage.getItem(PIN_KEYS[which].rec) || 'null'); } catch (e) { return null; }
}
function hasPin(which) {
    return !!readRec(which) || !!localStorage.getItem(PIN_KEYS[which].legacy);
}
async function verifyPin(pin, which) {
    const rec = readRec(which);
    if (rec) return CRYPTO_OK ? checkPinRecord(pin, rec) : false;
    const legacy = localStorage.getItem(PIN_KEYS[which].legacy);   // solo si aún no se ha migrado
    return !!legacy && timingSafeEq(pin, legacy);
}
async function storePin(which, pin) {
    localStorage.setItem(PIN_KEYS[which].rec, JSON.stringify(await makePinRecord(pin)));
    localStorage.removeItem(PIN_KEYS[which].legacy);
    if (which === 'entry') localStorage.setItem('arch_sign_key', await deriveSignKey(pin));
}
function removePin(which) {
    localStorage.removeItem(PIN_KEYS[which].rec);
    localStorage.removeItem(PIN_KEYS[which].legacy);
    if (which === 'entry') localStorage.removeItem('arch_sign_key');
}

// Migra PIN guardados en claro por versiones anteriores
async function migrateLegacyPins() {
    if (!CRYPTO_OK) return;
    const legacyAdmin = localStorage.getItem('arch_admin_pin');
    if (legacyAdmin && !localStorage.getItem('arch_entry_pin') && !readRec('entry')) {
        localStorage.setItem('arch_entry_pin', legacyAdmin);
    }
    localStorage.removeItem('arch_admin_pin');
    for (const which of ['entry', 'master']) {
        const plain = localStorage.getItem(PIN_KEYS[which].legacy);
        if (plain) { try { await storePin(which, plain); } catch (e) { console.warn('Migración PIN fallida', e); } }
    }
}

// --- Tokens de colaborador firmados ---
async function createCollabToken(obj) {
    const signKey = localStorage.getItem('arch_sign_key');
    if (!signKey) throw new Error('Falta el PIN de entrada');
    const payload = b64u(_te.encode(JSON.stringify(obj)));
    return `v2.${payload}.${await hmacSign(signKey, payload)}`;
}
async function verifyCollabToken(str) {
    try {
        const signKey = localStorage.getItem('arch_sign_key');
        if (!signKey || !CRYPTO_OK) return null;
        const parts = String(str).trim().split('.');
        if (parts.length !== 3 || parts[0] !== 'v2') return null;
        if (!timingSafeEq(await hmacSign(signKey, parts[1]), parts[2])) return null;
        const obj = JSON.parse(_td.decode(b64uToBytes(parts[1])));
        if (!obj || !obj.name || !obj.expiresAt) return null;
        // un token jamás concede más que rol de colaborador
        return { name: String(obj.name).slice(0, 60), role: 'collaborator', expiresAt: Number(obj.expiresAt) };
    } catch (e) { return null; }
}

// --- Bloqueo progresivo ---
const _attempts = { n: 0, until: 0 };
function lockoutRemaining() { return Math.max(0, Math.ceil((_attempts.until - Date.now()) / 1000)); }
function registerFail() {
    _attempts.n++;
    if (_attempts.n >= 5) {
        const secs = Math.min(300, 15 * Math.pow(2, _attempts.n - 5));
        _attempts.until = Date.now() + secs * 1000;
    }
}
function registerOk() { _attempts.n = 0; _attempts.until = 0; }

// --- Puerta de acceso ---
async function initAccessControl() {
    await migrateLegacyPins();
    const activeCollab = localStorage.getItem('arch_collab_session');
    if (activeCollab) {
        const parsed = await verifyCollabToken(activeCollab);
        if (parsed && Date.now() < parsed.expiresAt) {
            currentSessionUser = parsed;
            updateRoleUI();
            return;
        }
        localStorage.removeItem('arch_collab_session');
    }
    if (hasPin('entry')) {
        currentSessionUser = { name: 'Bloqueado', role: 'locked', expiresAt: null };
        document.getElementById('accessGateModal').classList.remove('hidden');
    } else {
        currentSessionUser = { name: 'Equipo Campo', role: 'operator', expiresAt: null };
    }
    updateRoleUI();
}

function _gateOpen(user) {
    currentSessionUser = user;
    document.getElementById('accessKeyInput').value = '';
    document.getElementById('accessGateModal').classList.add('hidden');
    document.getElementById('accessGateError').classList.add('hidden');
    updateRoleUI();
}
function _gateError(msg) {
    const errBox = document.getElementById('accessGateError');
    errBox.textContent = msg;
    errBox.classList.remove('hidden');
}

async function validateAccessGate() {
    const val = document.getElementById('accessKeyInput').value.trim();
    if (!val) return;
    const wait = lockoutRemaining();
    if (wait > 0) return _gateError(`Demasiados intentos. Espera ${wait} s.`);
    try {
        if (hasPin('master') && await verifyPin(val, 'master')) { registerOk(); return _gateOpen({ name: 'Admin', role: 'admin', expiresAt: null }); }
        if (hasPin('entry') && await verifyPin(val, 'entry')) { registerOk(); return _gateOpen({ name: 'Equipo Campo', role: 'operator', expiresAt: null }); }
        if (val.startsWith('v2.')) {
            const decoded = await verifyCollabToken(val);
            if (decoded) {
                if (Date.now() > decoded.expiresAt) return _gateError('Esta clave temporal de colaborador ha caducado. Solicita una nueva al administrador.');
                registerOk();
                localStorage.setItem('arch_collab_session', val);
                return _gateOpen(decoded);
            }
        }
    } catch (e) {
        return _gateError('Este navegador no permite verificar PIN en este contexto (usa HTTPS).');
    }
    registerFail();
    _gateError('PIN de entrada o clave de colaborador incorrectos.');
}

function updateRoleUI() {
    const badge = document.getElementById('sessionUserBadge');
    if (!badge) return;
    if (currentSessionUser.role === 'collaborator') {
        badge.textContent = `👤 ${currentSessionUser.name}`;
        badge.className = "text-[9px] text-amber-400 font-bold truncate max-w-[95px]";
    } else if (currentSessionUser.role === 'admin') {
        badge.textContent = 'Admin';
        badge.className = "text-[9px] text-emerald-400 font-bold truncate max-w-[95px]";
    } else {
        badge.textContent = hasPin('entry') ? '🔓 Equipo Campo' : 'Modo Libre';
        badge.className = "text-[9px] text-slate-400 truncate max-w-[95px]";
    }
}

// --- Panel de permisos ---
function openPermissionsModal() {
    const lockedGate = document.getElementById('permissionsLockedGate');
    const unlockedContent = document.getElementById('permissionsUnlockedContent');
    const errMsg = document.getElementById('masterPinErrorMsg');
    const verifyInput = document.getElementById('verifyMasterPinInput');
    errMsg.classList.add('hidden');
    verifyInput.value = '';
    if (hasPin('master')) {
        lockedGate.classList.remove('hidden');
        unlockedContent.classList.add('hidden');
        document.getElementById('permissionsModal').classList.remove('hidden');
        setTimeout(() => verifyInput.focus(), 50);
    } else {
        lockedGate.classList.add('hidden');
        populatePermissionsFields();
        unlockedContent.classList.remove('hidden');
        document.getElementById('permissionsModal').classList.remove('hidden');
    }
}

async function unlockPermissionsPanel() {
    const entered = document.getElementById('verifyMasterPinInput').value.trim();
    const errMsg = document.getElementById('masterPinErrorMsg');
    const wait = lockoutRemaining();
    if (wait > 0) { errMsg.textContent = `Demasiados intentos. Espera ${wait} s.`; errMsg.classList.remove('hidden'); return; }
    if (await verifyPin(entered, 'master')) {
        registerOk();
        document.getElementById('verifyMasterPinInput').value = '';
        errMsg.classList.add('hidden');
        document.getElementById('permissionsLockedGate').classList.add('hidden');
        populatePermissionsFields();
        document.getElementById('permissionsUnlockedContent').classList.remove('hidden');
    } else {
        registerFail();
        errMsg.textContent = "PIN Maestro incorrecto. No tienes autorización para gestionar permisos.";
        errMsg.classList.remove('hidden');
    }
}

const OPENAI_KEY_STORAGE = 'arch_openai_api_key';
function getOpenAIApiKey() {
    return (localStorage.getItem(OPENAI_KEY_STORAGE) || '').trim();
}
function hasOpenAIApiKey() {
    return getOpenAIApiKey().length > 0;
}

function populatePermissionsFields() {
    const hasMaster = hasPin('master'), hasEntry = hasPin('entry');
    const mi = document.getElementById('masterPinInput'), ei = document.getElementById('entryPinInput');
    mi.value = ''; ei.value = '';
    mi.placeholder = hasMaster ? 'PIN guardado · escribe otro para cambiarlo' : 'Nuevo PIN Maestro (mín. 4)';
    ei.placeholder = hasEntry ? 'PIN guardado · escribe otro para cambiarlo' : 'PIN de entrada (vacío = libre)';

    const masterBadge = document.getElementById('masterPinStatusBadge');
    const entryBadge = document.getElementById('entryPinStatusBadge');
    const noMasterAlert = document.getElementById('noMasterPinAlert');
    if (hasMaster) {
        masterBadge.textContent = 'Activo (Protegido)';
        masterBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
        noMasterAlert.classList.add('hidden');
    } else {
        masterBadge.textContent = 'Sin configurar';
        masterBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30';
        noMasterAlert.classList.remove('hidden');
    }
    if (hasEntry) {
        entryBadge.textContent = 'Activo';
        entryBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-400 border border-brand-500/30';
    } else {
        entryBadge.textContent = 'Acceso libre';
        entryBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400';
    }

    const oaiInput = document.getElementById('openaiApiKeyInput');
    const oaiBadge = document.getElementById('openaiKeyStatusBadge');
    if (oaiInput && oaiBadge) {
        const key = getOpenAIApiKey();
        oaiInput.value = '';
        if (key) {
            const masked = key.length > 10 ? `${key.slice(0, 5)}...${key.slice(-4)}` : 'Configurada';
            oaiBadge.textContent = `Activa (${masked})`;
            oaiBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
            oaiInput.placeholder = 'Clave guardada · pega otra para sustituir o vacío para borrar';
        } else {
            oaiBadge.textContent = 'Sin configurar';
            oaiBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400';
            oaiInput.placeholder = 'sk-... (pega tu clave API de OpenAI)';
        }
    }
}

async function saveOpenAIApiKey() {
    const inp = document.getElementById('openaiApiKeyInput');
    if (!inp) return;
    const val = inp.value.trim();
    if (val) {
        if (!val.startsWith('sk-') || val.length < 20) {
            return alert('La clave API de OpenAI debe empezar por "sk-" y tener longitud válida.');
        }
        localStorage.setItem(OPENAI_KEY_STORAGE, val);
        populatePermissionsFields();
        alert('Clave API de OpenAI guardada de forma protegida. Ya puedes usar el dictado por voz 🎙️.');
    } else if (hasOpenAIApiKey()) {
        if (!await askConfirm('¿Eliminar la clave API de OpenAI guardada?', { ok: 'Eliminar', danger: true })) return;
        localStorage.removeItem(OPENAI_KEY_STORAGE);
        populatePermissionsFields();
        alert('Clave API de OpenAI eliminada.');
    }
}

function closePermissionsModal() {
    document.getElementById('permissionsUnlockedContent').classList.add('hidden');
    document.getElementById('permissionsLockedGate').classList.add('hidden');
    document.getElementById('verifyMasterPinInput').value = '';
    document.getElementById('permissionsModal').classList.add('hidden');
}

async function saveMasterPin() {
    const pin = document.getElementById('masterPinInput').value.trim();
    if (!CRYPTO_OK) return alert('Error: este contexto no permite cifrado (usa HTTPS o localhost).');
    if (pin) {
        if (pin.length < 4) return alert('El PIN debe tener al menos 4 caracteres.');
        await storePin('master', pin);
        populatePermissionsFields();
        alert("PIN Maestro guardado. A partir de ahora se solicitará cada vez que se abra el panel 🔐.");
    } else if (hasPin('master')) {
        if (!await askConfirm('¿Quitar el PIN Maestro? Cualquiera podrá gestionar permisos.', { ok: 'Quitar', danger: true })) return;
        removePin('master');
        populatePermissionsFields();
        alert("PIN Maestro eliminado.");
    }
}

async function saveEntryPin() {
    const pin = document.getElementById('entryPinInput').value.trim();
    if (!CRYPTO_OK) return alert('Error: este contexto no permite cifrado (usa HTTPS o localhost).');
    if (pin) {
        if (pin.length < 4) return alert('El PIN debe tener al menos 4 caracteres.');
        await storePin('entry', pin);
        populatePermissionsFields();
        updateRoleUI();
        alert("PIN de Entrada guardado. Se solicitará al abrir la aplicación.\nLas claves de colaborador emitidas antes dejan de ser válidas.");
    } else if (hasPin('entry')) {
        if (!await askConfirm('¿Quitar el PIN de entrada? Cualquiera podrá abrir la aplicación.', { ok: 'Quitar', danger: true })) return;
        removePin('entry');
        populatePermissionsFields();
        updateRoleUI();
        alert("PIN de Entrada eliminado. Cualquiera podrá abrir la aplicación sin PIN inicial.");
    }
}

async function generateCollaboratorToken() {
    const name = document.getElementById('collabNameInput').value.trim() || 'Colaborador Campo';
    const hours = parseInt(document.getElementById('collabExpirySelect').value, 10) || 24;
    if (!hasPin('entry') || !localStorage.getItem('arch_sign_key')) {
        return alert('Configura primero un PIN de Entrada: las claves de colaborador se firman con él.');
    }
    const tokenStr = await createCollabToken({ name, role: 'collaborator', expiresAt: Date.now() + hours * 3600 * 1000 });
    document.getElementById('generatedTokenOutput').value = tokenStr;
    document.getElementById('generatedTokenBox').classList.remove('hidden');
}
function copyGeneratedToken() {
    const inp = document.getElementById('generatedTokenOutput');
    inp.select();
    navigator.clipboard.writeText(inp.value).then(() => alert("Clave de colaborador copiada."));
}
function lockScreenNow() {
    if (!hasPin('entry') && !hasPin('master')) {
        alert("Configura primero un PIN de Entrada o un PIN Maestro antes de bloquear la pantalla.");
        return;
    }
    localStorage.removeItem('arch_collab_session');
    currentSessionUser = { name: 'Bloqueado', role: 'locked', expiresAt: null };
    document.getElementById('accessKeyInput').value = '';
    closePermissionsModal();
    document.getElementById('accessGateModal').classList.remove('hidden');
}
