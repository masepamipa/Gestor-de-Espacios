/* ============================================================
   utils.js — utilidades comunes: versión, avisos (toast),
   confirmaciones no bloqueantes e identificadores
   ============================================================ */
const APP_VERSION = '15.8';

function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// --- Avisos tipo "toast": sustituyen a alert() (que bloquea la tablet) ---
function showToast(msg, opts = {}) {
    let host = document.getElementById('toastHost');
    if (!host) {
        host = document.createElement('div');
        host.id = 'toastHost';
        host.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:300;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none;width:min(92vw,460px);';
        document.body.appendChild(host);
    }
    const t = document.createElement('div');
    const isErr = opts.type === 'error';
    t.setAttribute('role', 'status');
    t.style.cssText = 'pointer-events:auto;width:100%;box-sizing:border-box;padding:10px 14px;border-radius:12px;font:600 12px/1.4 Inter,system-ui,sans-serif;color:#f8fafc;white-space:pre-line;box-shadow:0 8px 24px rgba(0,0,0,.5);border:1px solid ' +
        (isErr ? 'rgba(248,113,113,.6);background:#7f1d1d' : 'rgba(56,189,248,.45);background:#0f172a') + ';';
    t.textContent = String(msg);
    const remove = () => { t.style.opacity = '0'; setTimeout(() => t.remove(), 200); };
    t.addEventListener('click', remove);
    t.style.transition = 'opacity .2s';
    host.appendChild(t);
    const ms = opts.duration || Math.min(9000, Math.max(3000, 2200 + String(msg).length * 40));
    setTimeout(remove, ms);
}
// alert() nativo bloquea el hilo y en tablet resulta muy intrusivo → toast.
window.alert = (m) => showToast(m, { type: /^(error|no se pudo|fallo)/i.test(String(m)) ? 'error' : 'info' });

// --- Confirmación no bloqueante (devuelve Promise<boolean>) ---
function askConfirm(message, { ok = 'Aceptar', cancel = 'Cancelar', danger = false } = {}) {
    return new Promise(resolve => {
        const ov = document.createElement('div');
        ov.style.cssText = 'position:fixed;inset:0;z-index:400;background:rgba(2,6,23,.75);display:flex;align-items:center;justify-content:center;padding:16px;';
        const box = document.createElement('div');
        box.setAttribute('role', 'alertdialog');
        box.style.cssText = 'background:#0f172a;border:1px solid rgba(255,255,255,.15);border-radius:16px;padding:18px;max-width:420px;width:100%;color:#f1f5f9;font:500 13px/1.5 Inter,system-ui,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.6);';
        const p = document.createElement('div');
        p.style.cssText = 'white-space:pre-line;margin-bottom:14px;';
        p.textContent = message;
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;';
        const mk = (label, bg, val) => {
            const b = document.createElement('button');
            b.textContent = label;
            b.style.cssText = `padding:9px 16px;border-radius:10px;font-weight:700;font-size:12px;color:#fff;background:${bg};border:1px solid rgba(255,255,255,.15);min-height:40px;`;
            b.onclick = () => { ov.remove(); resolve(val); };
            return b;
        };
        row.append(mk(cancel, '#334155', false), mk(ok, danger ? '#dc2626' : '#0369a1', true));
        box.append(p, row);
        ov.appendChild(box);
        document.body.appendChild(ov);
        row.lastChild.focus();
    });
}
