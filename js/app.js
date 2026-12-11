        const LISTA_USOS = ["Almacén", "Aparcamiento", "Aseo", "Aula", "Aula Infantil", "Aula Magna", "Biblioteca", "Capilla", "Circulaciones", "Clínicas", "Cocina", "Comedor", "Departamento", "Despacho", "Gabinete Fisioterapia", "Gimnasio", "Instalaciones", "Laboratorio", "Laboratorio Investigación", "Multiusos", "Pista deportiva", "Preclínicas", "Sala de Lectura", "Sala de Reuniones", "Sala Trabajo", "Salón de Actos", "Secretaría", "Servicios", "Tutoría"];
        
        const CAT_EQUIP = {
            "Accesos": ["Antena control accesos", "Lector mural", "Manilla electrónica", "Otros"],
            "Clima": ["Casette", "Difusor", "Fancoil conductos", "Rejilla", "Split", "Otros"],
            "Electricidad": ["Cuadro eléctrico", "SAIS", "Otros"],
            "Fontanería": ["Inodoro", "Lavabo", "Plato de ducha", "Urinario", "Vertedero", "Otros"],
            "Iluminación": ["Aplique", "Downlight", "Fluorescente", "Halógeno LED", "Lineal", "Lum. Estanca", "Pantalla 120x60", "Pantalla 60x60", "Otros"],
            "Incendios": ["BIE", "Central de incendios", "Detector", "Extintor", "Megafonía", "Pulsador", "Otros"],
            "IT - Aulas": ["Altavoces", "Cámaras", "Micrófonos", "Ordenadores", "Pantalla Táctil principal", "Pantalla de Apoyo", "Proy. Pantalla de Tela", "Quodus", "RACK", "Toma Red", "WIFI", "Otros"],
            "IT - Cuartos Téc.": ["C.E. IT", "Electrónicas de red", "Grabadores", "RACK", "SAIs", "WIFI", "Otros"],
            "IT - Despachos": ["Escáneres", "Impresoras", "Pantallas Aux.", "Portátiles / PC", "WIFI", "Otros"],
            "IT - Lab. Clínicas": ["Pantalla Táctil principal", "Quodus", "Toma Red", "WIFI", "Otros"],
            "IT - Pasillos": ["16/9", "Impresoras", "RACK", "Strech", "Tomas Red", "Video Wall", "WIFI", "Otros"],
            "IT - Salas Eventos": ["Cámara", "Micrófono", "Pantalla de proy.", "Tomas Red", "WIFI", "Otros"],
            "Laboratorios": ["Autoclaves", "Incubadoras", "Neveras", "Neveras -80º", "Vitrina Gases", "Otros"],
            "Mobiliario": ["Armarios/Estanterías", "Bancos", "Camillas", "Mesas_Despacho", "Mesas_Lectura", "Mesas_Reunión", "Pizarras", "Puesto Simul.", "Puestos_Lab", "Pupitres", "Sillas_Aula", "Sillas_Confidente", "Sillas_Operativa", "Sillas_Taburete", "Sillones", "Sillón Odont.", "Sofás", "Taquillas", "Otros"],
            "Seguridad": ["Cámara", "Detector magnético", "Detector volumétrico", "Otros"]
        };

        const COLORES_USO = {
            "AULA": "#f59e0b", "AULA INFANTIL": "#f472b6", "AULA MAGNA": "#fbbf24", "BIBLIOTECA": "#a855f7",
            "DESPACHO": "#3b82f6", "DEPARTAMENTO": "#10b981", "LABORATORIO": "#06b6d4", "LABORATORIO INVESTIGACIÓN": "#0891b2",
            "ASEO": "#78350f", "CIRCULACIONES": "#64748b", "ALMACÉN": "#eab308", "COMEDOR": "#ef4444", 
            "GIMNASIO": "#84cc16", "INSTALACIONES": "#475569", "PISTA DEPORTIVA": "#65a30d", "SALA DE REUNIONES": "#8b5cf6",
            "SALA TRABAJO": "#d946ef", "SECRETARÍA": "#38bdf8", "GABINETE FISIOTERAPIA": "#14b8a6",
            "SALÓN DE ACTOS": "#ec4899", "CAPILLA": "#f43f5e", "COCINA": "#f97316", "SALA DE LECTURA": "#c084fc",
            "TUTORÍA": "#60a5fa", "MULTIUSOS": "#d946ef", "SERVICIOS": "#ea580c", "CLÍNICAS": "#2dd4bf", "CLINICAS": "#2dd4bf", "PRECLÍNICAS": "#38bdf8", "PRECLINICAS": "#38bdf8", "DEFAULT": "#94a3b8"
        };

        // --- CLAVES ÚNICAS DE EQUIPAMIENTO POR CATEGORÍA (EVITA DUPLICADOS ENTRE CATEGORÍAS) ---
        function normalizeHeaderToken(str) {
            return String(str || '')
                .trim()
                .replace(/ /g, '_')
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/º/g, 'O')
                .toUpperCase();
        }

        function makeEquipKey(cat, item) {
            return `${String(cat || '').trim().toUpperCase()}::${String(item || '').trim().toUpperCase()}`;
        }

        const EQUIP_HEADER_MAP = (() => {
            const byHeader = {};
            const byExactKey = {};
            const legacyUnique = {};
            const legacyCount = {};
            Object.keys(CAT_EQUIP).forEach(cat => {
                CAT_EQUIP[cat].forEach(item => {
                    const key = makeEquipKey(cat, item);
                    const fullHdr = `${cat.replace(/ /g, '_')}_${item.replace(/ /g, '_')}`;
                    const info = { key, cat, item, fullHeader: fullHdr };
                    byHeader[fullHdr.toUpperCase()] = info;
                    byHeader[normalizeHeaderToken(fullHdr)] = info;
                    byExactKey[key] = info;
                    const flat = item.toUpperCase();
                    legacyCount[flat] = (legacyCount[flat] || 0) + 1;
                    if (!legacyUnique[flat]) legacyUnique[flat] = info;
                });
            });
            return { byHeader, byExactKey, legacyUnique, legacyCount };
        })();

        function resolveEquipKeyFromHeader(hdr) {
            const raw = String(hdr || '').trim();
            if (!raw) return null;
            const hit = EQUIP_HEADER_MAP.byHeader[raw.toUpperCase()] || EQUIP_HEADER_MAP.byHeader[normalizeHeaderToken(raw)];
            return hit ? hit.key : null;
        }

        function formatEquipKeyLabel(k) {
            const up = String(k || '').trim().toUpperCase();
            const info = EQUIP_HEADER_MAP.byExactKey[up];
            if (info) return `${info.cat} · ${info.item}`;
            if (up.includes('::')) {
                const [c, it] = up.split('::');
                return `${c} · ${it}`;
            }
            return k;
        }

        // Codifica texto a Windows-1252 (ANSI) para compatibilidad directa de tildes con AutoCAD LISP y Excel
        function encodeCSVWindows1252(str) {
            const cp1252Extras = {
                0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85,
                0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
                0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
                0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
                0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C,
                0x017E: 0x9E, 0x0178: 0x9F
            };
            const bytes = new Uint8Array(str.length);
            for (let i = 0; i < str.length; i++) {
                const code = str.charCodeAt(i);
                if (code <= 0xFF) bytes[i] = code;
                else if (cp1252Extras[code] !== undefined) bytes[i] = cp1252Extras[code];
                else bytes[i] = 0x3F; // '?'
            }
            return bytes;
        }


        let floorsData = {};
        let currentFloorId = null;
        let selectedSpaceIndex = -1;
        let hoverSpaceIndex = -1; 
        let interactionMode = 'select';
        let activeEquipFilter = 'Mobiliario';
        let equipSortSnapshot = { floorId: null, spaceIndex: -1, activeKeys: new Set() };
        let prevRenderedFloorId = null;
        let prevRenderedSpaceIndex = -1;
        let prevRenderedEquipCat = null;
        let globalExternalPhotosPool = []; 
        let currentSessionUser = { name: 'Modo Libre', role: 'operator', expiresAt: null };

        // --- FOTOS EXTERNAS ---
        const IMG_EXT = /\.(jpe?g|png|heic|heif|webp|gif)$/i;
        const _codeRegexCache = new Map();

        // ¿El nombre de archivo corresponde a este código de espacio?
        // Compara el código completo: "A-1" ya no coincide con "A-12" ni con "A-10".
        function photoMatchesSpace(name, codigo) {
            if (!codigo) return false;
            let re = _codeRegexCache.get(codigo);
            if (!re) {
                const esc = String(codigo).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                re = new RegExp('(^|[^A-Za-z0-9])' + esc + '([^A-Za-z0-9]|$)', 'i');
                _codeRegexCache.set(codigo, re);
            }
            return re.test(name);
        }

        // Fotos de la carpeta vinculada que pertenecen al espacio (sin duplicar las que ya están en la app)
        function externalPhotosFor(esp) {
            const own = new Set((esp.fotos || []).map(f => f.name));
            return globalExternalPhotosPool.filter(p => photoMatchesSpace(p.name, esp.codigo) && !own.has(p.name));
        }

        function guessImageMimeFromName(filename) {
            const low = String(filename || '').toLowerCase();
            if (low.endsWith('.jpg') || low.endsWith('.jpeg')) return 'image/jpeg';
            if (low.endsWith('.png')) return 'image/png';
            if (low.endsWith('.webp')) return 'image/webp';
            if (low.endsWith('.gif')) return 'image/gif';
            if (low.endsWith('.heic')) return 'image/heic';
            if (low.endsWith('.heif')) return 'image/heif';
            return 'image/jpeg';
        }

        function updateLinkedPhotosUI() {
            const count = globalExternalPhotosPool.length;
            const badge = document.getElementById('linkedPhotosCountBadge');
            if (badge) {
                badge.textContent = String(count);
                badge.classList.toggle('hidden', count === 0);
            }
            const clearBtn = document.getElementById('btnClearLinkedPhotos');
            if (clearBtn) {
                clearBtn.classList.toggle('hidden', count === 0);
            }
            const statusBox = document.getElementById('photoLinkStatusBox');
            if (statusBox) {
                if (count === 0) {
                    statusBox.innerHTML = '<div class="text-slate-400">Sin fotografías externas vinculadas todavía.</div>';
                } else {
                    const floor = currentFloorId ? floorsData[currentFloorId] : null;
                    let matchInfo = '';
                    if (floor && floor.espacios.length) {
                        const conFotos = floor.espacios.filter(e => (e.fotos && e.fotos.length) || externalPhotosFor(e).length).length;
                        matchInfo = `<div class="text-emerald-400 font-semibold">${conFotos} de ${floor.espacios.length} espacios de "${escapeHtml(floor.nombre)}" tienen fotos asociadas.</div>`;
                    }
                    statusBox.innerHTML = `
                        <div><strong>Fotos externas indexadas:</strong> <span class="text-brand-400 font-mono font-bold">${count}</span></div>
                        ${matchInfo}`;
                }
            }
        }

        function openPhotoLinkModal() {
            const chk = document.getElementById('chkAppendExternalPhotos');
            if (chk && globalExternalPhotosPool.length === 0) chk.checked = false;
            updateLinkedPhotosUI();
            document.getElementById('photoLinkModal').classList.remove('hidden');
        }

        function closePhotoLinkModal() {
            document.getElementById('photoLinkModal').classList.add('hidden');
        }

        function triggerPhotoFilesPicker() {
            const inp = document.getElementById('photoFilesInput');
            if (inp) inp.click();
        }

        function triggerPhotoDirPicker() {
            const inp = document.getElementById('photoDirInput');
            if (inp) inp.click();
        }

        function clearExternalPhotosPool() {
            globalExternalPhotosPool.forEach(p => { try { URL.revokeObjectURL(p.url); } catch (e) {} });
            globalExternalPhotosPool = [];
            updateLinkedPhotosUI();
            if (selectedSpaceIndex !== -1) renderSidebar();
            showToast('Fotos externas desvinculadas');
        }

        async function indexExternalPhotoFileList(files) {
            if (!files || files.length === 0) return;
            const appendMode = !!(document.getElementById('chkAppendExternalPhotos')?.checked);
            if (!appendMode) {
                globalExternalPhotosPool.forEach(p => { try { URL.revokeObjectURL(p.url); } catch (e) {} });
                globalExternalPhotosPool = [];
            }

            const existingNames = new Set(globalExternalPhotosPool.map(p => p.name.toLowerCase()));
            let added = 0;
            let skipped = 0;
            let zipCount = 0;

            for (const f of files) {
                const nameLower = String(f.name || '').toLowerCase();
                if (nameLower.endsWith('.zip') || f.type === 'application/zip' || f.type === 'application/x-zip-compressed') {
                    if (typeof JSZip === 'undefined') {
                        skipped++;
                        continue;
                    }
                    try {
                        const zip = await JSZip.loadAsync(f);
                        zipCount++;
                        const entries = Object.values(zip.files);
                        for (const entry of entries) {
                            if (entry.dir) continue;
                            if (entry.name.startsWith('__MACOSX/') || entry.name.includes('/__MACOSX/')) continue;
                            const baseName = entry.name.split('/').pop();
                            if (!baseName || baseName.startsWith('._')) continue;
                            if (!IMG_EXT.test(baseName)) {
                                skipped++;
                                continue;
                            }
                            const key = baseName.toLowerCase();
                            if (existingNames.has(key)) continue;
                            const rawBlob = await entry.async('blob');
                            const typedBlob = new Blob([rawBlob], { type: guessImageMimeFromName(baseName) });
                            globalExternalPhotosPool.push({ name: baseName, url: URL.createObjectURL(typedBlob), isExternal: true });
                            existingNames.add(key);
                            added++;
                        }
                    } catch (err) {
                        alert(`No se pudo leer el archivo ZIP "${f.name}": ${err.message}`);
                    }
                } else if ((f.type && f.type.startsWith('image/')) || IMG_EXT.test(f.name)) {
                    const key = String(f.name || '').toLowerCase();
                    if (!existingNames.has(key)) {
                        globalExternalPhotosPool.push({ name: f.name, url: URL.createObjectURL(f), isExternal: true });
                        existingNames.add(key);
                        added++;
                    }
                } else {
                    skipped++;
                }
            }

            updateLinkedPhotosUI();
            closePhotoLinkModal();

            const floor = currentFloorId ? floorsData[currentFloorId] : null;
            let resumen = '';
            if (floor && floor.espacios.length) {
                const conFotos = floor.espacios.filter(e => (e.fotos && e.fotos.length) || externalPhotosFor(e).length).length;
                resumen = `\n${conFotos} de ${floor.espacios.length} espacios de esta planta ya tienen fotos.`;
            }
            const zipNote = zipCount > 0 ? ` (extraídas de ${zipCount} ZIP)` : '';
            alert(`¡Vinculación completada! ${added} fotografía(s) añadida(s)${zipNote}. Total vinculadas: ${globalExternalPhotosPool.length}.` + resumen +
                  (skipped ? `\n(${skipped} archivo(s) que no son imágenes se han ignorado.)` : ''));
            if (selectedSpaceIndex !== -1) renderSidebar();
        }

        async function handlePhotoFiles(event) {
            const files = Array.from(event.target.files || []);
            event.target.value = '';
            if (files.length === 0) return;
            await indexExternalPhotoFileList(files);
        }

        async function handlePhotoDirectory(event) {
            const files = Array.from(event.target.files || []);
            event.target.value = '';   // permite volver a vincular la misma carpeta para refrescarla
            if (files.length === 0) return;
            await indexExternalPhotoFileList(files);
        }

        let historyStack = [];

        function saveState(skipSidebarRender = false) {
            if(!currentFloorId) return;
            const floor = floorsData[currentFloorId];
            // Solo lo que el undo restaura (espacios sin fotos + trazos). Antes se clonaba la planta
            // completa, incluidas fotos y la imagen del PDF, en cada cambio.
            historyStack.push(JSON.stringify({
                espacios: floor.espacios.map(e => { const { fotos, ...rest } = e; return rest; }),
                anotaciones: floor.anotaciones || []
            }));
            if(historyStack.length > 30) historyStack.shift();
            scheduleAutosave();
            if(!skipSidebarRender && selectedSpaceIndex !== -1) renderSidebar();
        }

        function undo() {
            if(historyStack.length === 0 || !currentFloorId) return;
            const floor = floorsData[currentFloorId];
            const prev = JSON.parse(historyStack.pop());
            prev.espacios.forEach((esp, idx) => {
                esp.fotos = (floor.espacios[idx] && floor.espacios[idx].fotos) || [];
            });
            floor.espacios = prev.espacios;
            floor.anotaciones = prev.anotaciones;
            scheduleAutosave();
            renderSidebar(); redrawAll();
        }

        // --- HERRAMIENTAS DE ANOTACIÓN (COLOR Y GROSOR CON ESTILOS INLINE GARANTIZADOS) ---
        let isDrawing = false, drawTool = 'pen', strokeColor = '#ef4444', strokeWidth = 4, currentStroke = null;
        let eraserCursorPos = null;

        function updateColorPaletteUI() {
            const swatches = document.querySelectorAll('#colorPalette .color-swatch');
            swatches.forEach(btn => {
                const rawColor = btn.getAttribute('data-color') || '#ef4444';
                const btnColor = rawColor.toLowerCase();
                const isSelected = (drawTool === 'pen') && (btnColor === strokeColor.toLowerCase());
                const isWhite = (btnColor === '#ffffff');

                btn.style.backgroundColor = rawColor;
                btn.style.opacity = isSelected ? '1' : '0.65';
                btn.style.transform = isSelected ? 'scale(1.22)' : 'scale(1)';
                btn.style.boxShadow = isSelected
                    ? '0 0 0 2px #0f172a, 0 0 0 4px #38bdf8'
                    : (isWhite ? 'inset 0 0 0 1px #0f172a' : '0 1px 3px rgba(0,0,0,0.5)');
            });
            updateStrokePreviewUI();
        }

        function updateStrokePreviewUI() {
            const valEl = document.getElementById('strokeWidthVal');
            const dotEl = document.getElementById('strokePreviewDot');
            if (valEl) valEl.textContent = `${strokeWidth}`;
            if (dotEl) {
                const visualSize = Math.max(4, Math.min(18, Math.round(strokeWidth * 0.75)));
                dotEl.style.width = `${visualSize}px`;
                dotEl.style.height = `${visualSize}px`;
                dotEl.style.backgroundColor = (drawTool === 'eraser') ? '#f43f5e' : strokeColor;
            }
        }

        function setDrawTool(tool) {
            drawTool = tool;
            document.getElementById('btnToolPen').className = tool === 'pen' ? 'px-2 py-1 rounded text-[10px] font-bold bg-brand-600 text-white shadow' : 'px-2 py-1 rounded text-[10px] font-bold text-slate-300 hover:text-white';
            document.getElementById('btnToolEraser').className = tool === 'eraser' ? 'px-2 py-1 rounded text-[10px] font-bold bg-rose-600 text-white shadow' : 'px-2 py-1 rounded text-[10px] font-bold text-slate-300 hover:text-white';
            document.getElementById('lblSize').textContent = tool === 'eraser' ? 'Radio:' : 'Grosor:';
            const slider = document.getElementById('strokeWidth');
            if(tool === 'eraser' && parseInt(slider.value, 10) < 10) {
                slider.value = 14;
                strokeWidth = 14;
            }
            updateColorPaletteUI();
            redrawAll();
        }

        function setStrokeColor(hex) { 
            strokeColor = hex; 
            if (drawTool === 'eraser') {
                setDrawTool('pen');
            } else {
                updateColorPaletteUI();
            }
        }

        function setStrokeW(w) { 
            strokeWidth = parseInt(w, 10) || 4; 
            updateStrokePreviewUI();
        }

        function undoDraw() {
            if(!currentFloorId) return;
            const anots = floorsData[currentFloorId].anotaciones;
            if(anots && anots.length > 0) {
                anots.pop();
                scheduleAutosave();
                redrawAll();
            }
        }

        function erasePartialAt(wx, wy, screenRadius) {
            if(!currentFloorId) return;
            const worldRadius = screenRadius / scale;
            const anots = floorsData[currentFloorId].anotaciones || [];
            let newAnots = [];
            let changed = false;

            anots.forEach(stroke => {
                if(!stroke || !stroke.points || stroke.points.length === 0) return;
                let currentSegment = [];
                for(let i = 0; i < stroke.points.length; i++) {
                    const pt = stroke.points[i];
                    const dist = Math.hypot(pt.x - wx, pt.y - wy);
                    if(dist > worldRadius) {
                        currentSegment.push(pt);
                    } else {
                        changed = true;
                        if(currentSegment.length >= 2) {
                            newAnots.push({ color: stroke.color, width: stroke.width, points: currentSegment });
                        }
                        currentSegment = [];
                    }
                }
                if(currentSegment.length >= 2) {
                    newAnots.push({ color: stroke.color, width: stroke.width, points: currentSegment });
                }
            });

            if(changed) {
                floorsData[currentFloorId].anotaciones = newAnots;
                scheduleAutosave();
            }
        }

        let scale = 1, offsetX = 0, offsetY = 0;
        let isPanning = false, isMiddlePan = false, startPanX = 0, startPanY = 0;
        let canvasCssW = 0, canvasCssH = 0, dpr = 1;

        // Variables para zoom táctil con dos dedos (Pinch-to-Zoom + Pan simultáneo) y protección anti-doble-evento en iPadOS
        let isPinching = false;
        let wasPinching = false;
        let touchMoved = false;
        let touchStartSingleX = 0, touchStartSingleY = 0;
        let initialPinchDist = 1;
        let initialPinchScale = 1;
        let pinchWorldAnchorX = 0, pinchWorldAnchorY = 0;
        let lastTouchGestureTime = 0;
        let lastCalibRegisterTime = 0;

        const planoCanvas = document.getElementById('planoCanvas');
        const ctxPlano = planoCanvas.getContext('2d');
        const drawCanvas = document.getElementById('drawCanvas');
        const ctxDraw = drawCanvas.getContext('2d');

        window.addEventListener('DOMContentLoaded', async () => {
            document.querySelectorAll('[data-app-version]').forEach(e => e.textContent = 'v' + APP_VERSION);
            await initAccessControl();
            if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
            await initPdfAssocStore();
            if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
                navigator.serviceWorker.register('sw.js').catch(err => console.warn('SW no registrado:', err));
            }
            updateColorPaletteUI();
            const savedEmail = localStorage.getItem('arch_report_email');
            if(savedEmail) document.getElementById('emailRecipientInput').value = savedEmail;
            const savedInterval = localStorage.getItem('arch_autobackup_mins') || '0';
            document.getElementById('autoBackupIntervalSelect').value = savedInterval;
            setAutoBackupInterval(savedInterval);

            initCanvasEvents(); resizeCanvases();
            window.addEventListener('resize', resizeCanvases);
            initVirtualKeyboard();
            checkPreviousAutosave();
            setInterval(() => {
                if (Object.keys(floorsData).length > 0) saveSessionToIndexedDB();
            }, 60000);
        });

        function resizeCanvases() {
            const viewport = document.getElementById('mainViewport');
            canvasCssW = viewport.clientWidth;
            canvasCssH = viewport.clientHeight;
            dpr = Math.max(1, window.devicePixelRatio || 1);

            planoCanvas.style.width = drawCanvas.style.width = canvasCssW + 'px';
            planoCanvas.style.height = drawCanvas.style.height = canvasCssH + 'px';

            planoCanvas.width = drawCanvas.width = Math.round(canvasCssW * dpr);
            planoCanvas.height = drawCanvas.height = Math.round(canvasCssH * dpr);

            if (currentFloorId) redrawAllNow();
        }

        function calcAforoCTE(uso, area) {
            const u = uso.toUpperCase();
            if (u === "AULA" || u === "AUL") return area <= 60.0 ? Math.floor(area / 1.5) : Math.floor((60.0 / 1.5) + ((area - 60.0) / 1.0));
            let r = 10.0;
            if (["ALMACÉN", "ALMACEN"].includes(u)) r = 40.0;
            else if (["APARCAMIENTO", "APA"].includes(u)) r = 15.0;
            else if (["ASEO", "ASE", "CIRCULACIONES", "CIR", "INSTALACIONES", "INS"].includes(u)) r = 0.0;
            else if (["AULA INFANTIL", "AINF", "BIBLIOTECA", "BIB", "SALA DE REUNIONES", "SALA DE LECTURA", "SALA TRABAJO"].includes(u)) r = 2.0;
            else if (["CAPILLA", "CAP", "SALÓN DE ACTOS", "SALON", "AULA MAGNA", "MULTIUSOS", "MULT"].includes(u)) r = 1.0;
            else if (["COCINA", "COC", "DEPARTAMENTO", "DESPACHO", "LABORATORIO INVESTIGACIÓN", "SECRETARÍA", "SERVICIOS", "SERV"].includes(u)) r = 10.0;
            else if (["COMEDOR", "COM"].includes(u)) r = 1.5;
            else if (["LABORATORIO", "GIMNASIO", "PISTA DEPORTIVA", "CLÍNICAS", "CLINICAS", "PRECLÍNICAS", "PRECLINICAS"].includes(u)) r = 5.0;
            return r === 0.0 ? 0 : Math.floor(area / r);
        }

        // --- TECLADO TÁCTIL CON ACTUALIZACIÓN EN TIEMPO REAL, ACENTO POR PULSACIÓN LARGA Y CANCELAR ---
        let activeVkInput = null, activeVkLabel = '', vkMode = 'numeric', isCaps = true, isFirstVkPress = false;
        let vkOriginalValue = '', vkSavedUndoState = false;
        const VK_ACCENT_MAP = { 'A': 'Á', 'E': 'É', 'I': 'Í', 'O': 'Ó', 'U': 'Ú' };
        const VK_LONG_PRESS_MS = 380;

        function initVirtualKeyboard() {
            const panel = document.getElementById('vkPanel');
            ['touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'click'].forEach(evtName => {
                panel.addEventListener(evtName, (e) => {
                    e.stopPropagation();
                }, { passive: false });
            });
            renderVK();
        }

        function bindVkButtonAction(btn, actionFn) {
            let handledByTouch = false;
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                e.stopPropagation();
                handledByTouch = true;
                actionFn();
                setTimeout(() => { handledByTouch = false; }, 350);
            }, { passive: false });

            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (handledByTouch) return;
                actionFn();
            });
        }

        function bindVkKeyWithLongPress(btn, onShortPress, onLongPress) {
            let timer = null;
            let longPressed = false;
            let handledByTouch = false;
            let touchMovedOut = false;
            let mouseDown = false;
            let startX = 0, startY = 0;

            const clearTimer = () => {
                if (timer) {
                    clearTimeout(timer);
                    timer = null;
                }
            };

            const triggerAccent = () => {
                longPressed = true;
                btn.classList.add('!bg-sky-600', '!text-white');
                setTimeout(() => btn.classList.remove('!bg-sky-600', '!text-white'), 220);
                if (navigator.vibrate) { try { navigator.vibrate(20); } catch (e) {} }
                onLongPress();
            };

            btn.addEventListener('contextmenu', (e) => e.preventDefault());

            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                e.stopPropagation();
                handledByTouch = true;
                longPressed = false;
                touchMovedOut = false;
                const t = e.touches[0];
                startX = t ? t.clientX : 0;
                startY = t ? t.clientY : 0;
                clearTimer();
                timer = setTimeout(triggerAccent, VK_LONG_PRESS_MS);
            }, { passive: false });

            btn.addEventListener('touchmove', (e) => {
                const t = e.touches[0];
                if (t && Math.hypot(t.clientX - startX, t.clientY - startY) > 16) {
                    touchMovedOut = true;
                    clearTimer();
                }
            }, { passive: true });

            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                e.stopPropagation();
                clearTimer();
                if (!longPressed && !touchMovedOut) {
                    onShortPress();
                }
                setTimeout(() => { handledByTouch = false; }, 400);
            }, { passive: false });

            btn.addEventListener('touchcancel', () => {
                clearTimer();
                setTimeout(() => { handledByTouch = false; }, 400);
            });

            btn.addEventListener('mousedown', (e) => {
                if (handledByTouch || e.button !== 0) return;
                e.preventDefault();
                e.stopPropagation();
                mouseDown = true;
                longPressed = false;
                clearTimer();
                timer = setTimeout(triggerAccent, VK_LONG_PRESS_MS);
            });

            btn.addEventListener('mouseup', (e) => {
                if (handledByTouch || !mouseDown) return;
                e.preventDefault();
                e.stopPropagation();
                mouseDown = false;
                clearTimer();
                if (!longPressed) {
                    onShortPress();
                }
            });

            btn.addEventListener('mouseleave', () => {
                mouseDown = false;
                clearTimer();
            });

            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
            });
        }
        
        function openVK(element, mode, label = 'Campo') {
            if (activeVkInput && activeVkInput !== element) {
                activeVkInput.classList.remove('vk-active-input');
                activeVkInput.dispatchEvent(new Event('change'));
                vkSavedUndoState = false;
            }
            activeVkInput = element;
            activeVkLabel = label;
            vkMode = mode;
            isCaps = true;
            isFirstVkPress = true;
            vkOriginalValue = element ? element.value : '';
            
            saveState(true);
            vkSavedUndoState = true;

            if (element) {
                element.classList.add('vk-active-input');
                if (element.select) element.select();
            }
            updateVKHeaderDisplay();
            renderVK();
            document.getElementById('vkPanel').classList.remove('hidden');
        }

        function updateVKHeaderDisplay() {
            document.getElementById('vkTitle').textContent = `Editando: ${activeVkLabel}`;
            const badge = document.getElementById('vkLiveValueBadge');
            if (badge && activeVkInput) {
                badge.textContent = activeVkInput.value !== '' ? activeVkInput.value : '(vacío)';
            }
        }

        function closeVK() {
            document.getElementById('vkPanel').classList.add('hidden');
            vkSavedUndoState = false;
            if (activeVkInput) {
                const el = activeVkInput;
                el.classList.remove('vk-active-input');
                activeVkInput = null;
                el.dispatchEvent(new Event('change'));
                scheduleAutosave();
                if (selectedSpaceIndex !== -1) renderSidebar();
            }
        }

        function cancelVK() {
            document.getElementById('vkPanel').classList.add('hidden');
            const el = activeVkInput;
            activeVkInput = null;
            if (el) {
                el.classList.remove('vk-active-input');
                el.value = vkOriginalValue;
            }
            if (vkSavedUndoState && historyStack.length > 0 && currentFloorId) {
                const floor = floorsData[currentFloorId];
                const prev = JSON.parse(historyStack.pop());
                prev.espacios.forEach((esp, idx) => {
                    esp.fotos = (floor.espacios[idx] && floor.espacios[idx].fotos) || [];
                });
                floor.espacios = prev.espacios;
                floor.anotaciones = prev.anotaciones;
            }
            vkSavedUndoState = false;
            if (selectedSpaceIndex !== -1) renderSidebar();
        }

        function toggleVKMode() { vkMode = (vkMode === 'numeric') ? 'text' : 'numeric'; renderVK(); }
        function toggleCaps() { isCaps = !isCaps; renderVK(); }
        
        function vkType(char) {
            if (!activeVkInput) return;
            if (char === 'BACK') {
                if (isFirstVkPress) { activeVkInput.value = ''; isFirstVkPress = false; } 
                else { activeVkInput.value = activeVkInput.value.slice(0, -1); }
            } else if (char === 'CLEAR') { 
                activeVkInput.value = ''; 
                isFirstVkPress = false; 
            } else if (char === 'ENTER') { 
                closeVK(); 
                return; 
            } else {
                if (isFirstVkPress) { 
                    activeVkInput.value = isCaps ? char.toUpperCase() : char.toLowerCase(); 
                    isFirstVkPress = false; 
                } else { 
                    activeVkInput.value += isCaps ? char.toUpperCase() : char.toLowerCase(); 
                }
            }
            updateVKHeaderDisplay();
            activeVkInput.dispatchEvent(new Event('input'));
        }

        function renderVK() {
            const container = document.getElementById('vkKeysContainer'); container.innerHTML = '';
            if (vkMode === 'numeric') {
                document.getElementById('vkPanel').classList.replace('max-w-2xl', 'max-w-xs'); 
                const layout = [['1','2','3'],['4','5','6'],['7','8','9'],['CLEAR','0','BACK'],['.','ENTER']];
                layout.forEach(row => {
                    const rowDiv = document.createElement('div'); rowDiv.className = "flex gap-1";
                    row.forEach(key => {
                        const btn = document.createElement('button');
                        btn.type = 'button';
                        btn.className = `vk-btn flex-1 py-3 text-lg ${key==='ENTER'?'bg-emerald-600':''}`;
                        btn.innerHTML = key === 'BACK' ? '⌫' : (key === 'ENTER' ? 'OK' : (key === 'CLEAR' ? 'C' : key));
                        bindVkButtonAction(btn, () => vkType(key));
                        rowDiv.appendChild(btn);
                    }); container.appendChild(rowDiv);
                });
            } else {
                document.getElementById('vkPanel').classList.replace('max-w-xs', 'max-w-2xl'); 
                const layout = [
                    ['1','2','3','4','5','6','7','8','9','0'],
                    ['Q','W','E','R','T','Y','U','I','O','P'],
                    ['A','S','D','F','G','H','J','K','L','Ñ'],
                    ['SHIFT','Z','X','C','V','B','N','M','.','BACK'],
                    ['-', '/', 'SPACE', 'ENTER']
                ];
                const alphaRe = /^[A-ZÁÉÍÓÚÜÑ]$/;
                layout.forEach(row => {
                    const rowDiv = document.createElement('div'); rowDiv.className = "flex gap-1 justify-center";
                    row.forEach(key => {
                        const btn = document.createElement('button');
                        btn.type = 'button';
                        let dispChar = key, flexClass = 'flex-1';
                        const accentedUpper = VK_ACCENT_MAP[key] || null;
                        if (key === 'SPACE') { dispChar = 'Espacio'; flexClass = 'flex-[4]'; }
                        else if (key === 'ENTER') { dispChar = 'OK'; flexClass = 'flex-[2] bg-emerald-600'; }
                        else if (key === 'BACK') { dispChar = '⌫'; }
                        else if (key === 'SHIFT') { dispChar = '⇧'; flexClass = isCaps ? 'flex-1 bg-brand-700' : 'flex-1 bg-slate-800'; }
                        else if (alphaRe.test(key)) { dispChar = isCaps ? key : key.toLowerCase(); }

                        if (accentedUpper) {
                            const accDisp = isCaps ? accentedUpper : accentedUpper.toLowerCase();
                            btn.className = `vk-btn relative py-2.5 text-sm ${flexClass}`;
                            btn.innerHTML = `${dispChar}<span class="absolute top-0.5 right-1 text-[9px] text-sky-400/80 font-normal pointer-events-none leading-none">${accDisp}</span>`;
                            bindVkKeyWithLongPress(
                                btn,
                                () => vkType(isCaps ? key : key.toLowerCase()),
                                () => vkType(isCaps ? accentedUpper : accentedUpper.toLowerCase())
                            );
                        } else {
                            btn.className = `vk-btn py-2.5 text-sm ${flexClass}`;
                            btn.innerHTML = dispChar;
                            bindVkButtonAction(btn, () => {
                                if (key === 'SHIFT') toggleCaps();
                                else if (key === 'SPACE') vkType(' ');
                                else vkType(alphaRe.test(key) ? (isCaps ? key : key.toLowerCase()) : key);
                            });
                        }
                        rowDiv.appendChild(btn);
                    }); container.appendChild(rowDiv);
                });
            }
        }

        const NON_EQUIP_KEYS = new Set([
            'MINX', 'MINY', 'MAXX', 'MAXY',
            'MIN_X', 'MIN_Y', 'MAX_X', 'MAX_Y',
            'XMIN', 'XMAX', 'YMIN', 'YMAX',
            'AREA', 'AREA_M2', 'PERIMETRO',
            'AFORO_CTE', 'AFORO_REAL', 'OCUPACION',
            'CODIGO', 'COD_ESPACIO', 'COD_REAL', 'COD_IT',
            'SIGMA', 'BULLET', 'USO', 'NOMBRE', 'PUNTOS'
        ]);

        function sanitizeEquipMap(eqMap) {
            if (!eqMap || typeof eqMap !== 'object') return {};
            const cleaned = {};
            Object.entries(eqMap).forEach(([k, v]) => {
                const up = String(k || '').trim().toUpperCase();
                if (!up || NON_EQUIP_KEYS.has(up)) return;
                if (up.includes('::')) {
                    const migrated = up.startsWith('IT - LABORATORIOS::')
                        ? 'IT - LAB. CLÍNICAS::' + up.slice('IT - LABORATORIOS::'.length)
                        : up;
                    cleaned[migrated] = v;
                } else {
                    const hdrKey = resolveEquipKeyFromHeader(up);
                    if (hdrKey) {
                        cleaned[hdrKey] = v;
                    } else if (EQUIP_HEADER_MAP.legacyUnique[up]) {
                        cleaned[EQUIP_HEADER_MAP.legacyUnique[up].key] = v;
                    } else {
                        cleaned[up] = v;
                    }
                }
            });
            return cleaned;
        }

        function parseCSVContent(text, filename = "Planta") {
            const cleanText = text.replace(/^\uFEFF/, '');
            const lines = cleanText.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
            if (lines.length < 2) throw new Error("CSV vacío o erróneo.");
            
            const delimiter = lines[0].includes(';') ? ';' : ',';
            const headersCache = splitCSVRow(lines[0], delimiter).map(h => h.trim());
            const hUp = headersCache.map(h => h.toUpperCase());

            const getIdx = (keywords) => {
                for (let kw of keywords) {
                    let i = hUp.findIndex(h => h.includes(kw));
                    if(i !== -1) return i;
                } return -1;
            };

            const idx = {
                cod: getIdx(['CODIGO', 'COD_ESPACIO']) > -1 ? getIdx(['CODIGO', 'COD_ESPACIO']) : 0,
                uso: getIdx(['USO']) > -1 ? getIdx(['USO']) : 1,
                nom: getIdx(['NOMBRE']) > -1 ? getIdx(['NOMBRE']) : 2,
                area: getIdx(['AREA', 'SUP']), ocuReal: getIdx(['AFORO_REAL', 'AFORO REAL', 'OCUPACION']),
                sigma: getIdx(['SIGMA']), bul: getIdx(['BULLET']), codReal: getIdx(['COD_REAL', 'REAL']),
                codIt: getIdx(['COD_IT']), pts: getIdx(['PUNTO', 'VERTICE', 'COORD'])
            };

            const spacesList = [];
            for (let i = 1; i < lines.length; i++) {
                const cols = splitCSVRow(lines[i], delimiter);
                if (cols.length < 2) continue;
                let ptsStr = "";
                if (idx.pts !== -1 && cols[idx.pts]) ptsStr = cols[idx.pts].trim();
                else { for (let c = cols.length - 1; c >= 0; c--) { if (cols[c] && (cols[c].includes('|') || cols[c].includes('('))) { ptsStr = cols[c].trim(); break; } } }

                const space = {
                    rawCols: [...cols], codigo: cols[idx.cod] || `ESP-${i}`, uso: cols[idx.uso] || "Aula",
                    nombre: idx.nom !== -1 ? cols[idx.nom] : "", area: idx.area !== -1 ? (parseFloat(cols[idx.area].replace(',','.')) || 0) : 0,
                    ocuReal: idx.ocuReal !== -1 ? (parseInt(cols[idx.ocuReal]) || 0) : 0,
                    sigma: idx.sigma !== -1 ? cols[idx.sigma] : "", bul: idx.bul !== -1 ? cols[idx.bul] : "",
                    codReal: idx.codReal !== -1 ? cols[idx.codReal] : "", codIt: idx.codIt !== -1 ? cols[idx.codIt] : "",
                    puntosStr: ptsStr, puntos: parseCoordinatesString(ptsStr), equipamiento: {}, fotos: []
                };

                const excludedCols = new Set([
                    idx.cod, idx.uso, idx.nom, idx.area, idx.ocuReal,
                    idx.sigma, idx.bul, idx.codReal, idx.codIt, idx.pts
                ]);

                headersCache.forEach((hdr, colIdx) => {
                    if (excludedCols.has(colIdx)) return;
                    const rawUpper = hdr.trim().toUpperCase();
                    if (NON_EQUIP_KEYS.has(rawUpper)) return;

                    const qty = parseInt(cols[colIdx], 10);
                    if (!isNaN(qty) && qty > 0) {
                        const matchedKey = resolveEquipKeyFromHeader(hdr);
                        if (matchedKey) {
                            space.equipamiento[matchedKey] = qty;
                        } else {
                            let rawKey = hdr.trim().toUpperCase();
                            if (!NON_EQUIP_KEYS.has(rawKey)) {
                                space.equipamiento[rawKey] = qty;
                            }
                        }
                    }
                });

                space._initial = JSON.parse(JSON.stringify({
                    uso: space.uso,
                    nombre: space.nombre,
                    ocuReal: space.ocuReal,
                    codReal: space.codReal,
                    codIt: space.codIt,
                    sigma: space.sigma,
                    bul: space.bul,
                    equipamiento: space.equipamiento
                }));

                if (space.puntos.length >= 3) spacesList.push(space);
            }
            if (spacesList.length === 0) throw new Error("No se encontraron espacios con coordenadas válidas en el archivo.");
            spacesList._hasOcuRealCol = (idx.ocuReal !== -1);
            return spacesList;
        }

        function splitCSVRow(rowStr, delimiter) {
            const result = []; let current = ""; let inQuotes = false;
            for (let i = 0; i < rowStr.length; i++) {
                const char = rowStr[i];
                if (char === '"') inQuotes = !inQuotes;
                else if (char === delimiter && !inQuotes) { result.push(current); current = ""; }
                else { current += char; }
            } result.push(current); return result;
        }

        function parseCoordinatesString(ptsStr) {
            if (!ptsStr) return [];
            return ptsStr.replace(/;/g, '|').split('|').map(p => p.trim()).filter(p => p.length > 0).map(raw => {
                const parts = raw.replace(/[()]/g, '').split(/[\s,]+/).map(v => v.trim()).filter(v => v.length > 0);
                return (parts.length >= 2) ? { x: parseFloat(parts[0].replace(',', '.')), y: parseFloat(parts[1].replace(',', '.')) } : null;
            }).filter(p => p !== null);
        }

        function readFileWithFallback(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (evt) => {
                    const text = evt.target.result;
                    if (text.includes('\uFFFD')) {
                        const fallbackReader = new FileReader();
                        fallbackReader.onload = (e2) => resolve(e2.target.result);
                        fallbackReader.onerror = () => reject(new Error(`No se pudo leer ${file.name}`));
                        fallbackReader.readAsText(file, 'ISO-8859-1');
                    } else {
                        resolve(text);
                    }
                };
                reader.onerror = () => reject(new Error(`No se pudo leer ${file.name}`));
                reader.readAsText(file, 'UTF-8');
            });
        }

        async function handleFileSelect(event) {
            const files = Array.from(event.target.files);
            event.target.value = '';
            if (files.length === 0) return;

            let lastLoadedId = null;
            let errors = [];

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                try {
                    const text = await readFileWithFallback(file);
                    const spaces = parseCSVContent(text, file.name);
                    const baseName = file.name.replace(/\.[^/.]+$/, "");
                    
                    const existingEntry = Object.values(floorsData).find(f => f.nombre === baseName);
                    let targetId = `floor_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 6)}`;

                    let didReplace = false;
                    if (existingEntry) {
                        const replace = await askConfirm(`La planta "${baseName}" ya está cargada.\n\n• REEMPLAZAR: actualiza los datos desde el nuevo CSV conservando marcas de Recogido, fotos, anotaciones, capturas y plano PDF.\n• COPIA: la carga como planta adicional.`, { ok: 'Reemplazar', cancel: 'Copia' });
                        if (replace) {
                            targetId = existingEntry.id;
                            didReplace = true;
                        }
                    }

                    let preservedRecogidos = 0;
                    let preservedPhotos = 0;
                    if (didReplace && existingEntry && Array.isArray(existingEntry.espacios)) {
                        const prevByCode = new Map();
                        existingEntry.espacios.forEach(prevEsp => {
                            const key = String(prevEsp.codigo || '').trim().toUpperCase();
                            if (key) prevByCode.set(key, prevEsp);
                        });
                        spaces.forEach(sp => {
                            const key = String(sp.codigo || '').trim().toUpperCase();
                            const prevEsp = prevByCode.get(key);
                            if (prevEsp) {
                                if (prevEsp.recogido) {
                                    sp.recogido = true;
                                    sp.recogidoAt = prevEsp.recogidoAt || Date.now();
                                    preservedRecogidos++;
                                }
                                if (Array.isArray(prevEsp.fotos) && prevEsp.fotos.length > 0) {
                                    sp.fotos = prevEsp.fotos;
                                    preservedPhotos += prevEsp.fotos.length;
                                }
                                if (!spaces._hasOcuRealCol && prevEsp.ocuReal) {
                                    sp.ocuReal = prevEsp.ocuReal;
                                    if (sp._initial) sp._initial.ocuReal = prevEsp.ocuReal;
                                }
                            }
                        });
                    }

                    const preservedPdf = (existingEntry && existingEntry.pdfLayer) ? existingEntry.pdfLayer : getSavedPdfAssociationByFloorName(baseName);
                    floorsData[targetId] = {
                        id: targetId,
                        nombre: baseName,
                        espacios: spaces,
                        anotaciones: didReplace ? (existingEntry.anotaciones || []) : [],
                        capturas: didReplace ? (existingEntry.capturas || []) : [],
                        csvVisible: didReplace ? (existingEntry.csvVisible !== false) : true,
                        pdfLayer: preservedPdf || null
                    };
                    if (didReplace && (preservedRecogidos > 0 || preservedPhotos > 0 || (floorsData[targetId].anotaciones.length > 0) || (floorsData[targetId].capturas.length > 0))) {
                        showToast(`✓ "${baseName}" actualizada (conservados ${preservedRecogidos} recogidos, ${preservedPhotos} fotos y anotaciones)`, { duration: 3500 });
                    }
                    lastLoadedId = targetId;
                } catch (err) {
                    errors.push(`${file.name}: ${err.message}`);
                }
            }

            if (errors.length > 0) {
                alert("Aviso durante la carga:\n" + errors.join("\n"));
            }

            if (lastLoadedId) {
                scheduleAutosave();
                updateFloorSelectorUI(lastLoadedId);
            }
        }

        function updateFloorSelectorUI(selectFloorId) {
            document.getElementById('emptyState').classList.add('hidden');
            document.getElementById('floorContainer').classList.remove('hidden');
            const selectEl = document.getElementById('floorSelect'); selectEl.innerHTML = '';
            Object.keys(floorsData).forEach(fid => {
                const opt = document.createElement('option'); opt.value = fid; opt.textContent = floorsData[fid].nombre; selectEl.appendChild(opt);
            }); selectEl.value = selectFloorId; switchFloor(selectFloorId);
        }

        function updateCaptureCounterUI() {
            const btn = document.getElementById('btnCaptureJPG');
            if (!btn) return;
            const count = (currentFloorId && floorsData[currentFloorId]?.capturas) ? floorsData[currentFloorId].capturas.length : 0;
            btn.textContent = count > 0 ? `📸 JPG (${count})` : '📸 JPG';
        }

        function switchFloor(floorId) {
            currentFloorId = floorId; selectedSpaceIndex = -1; closeVK(); historyStack = [];
            cancelPdfCalibration();
            updateCaptureCounterUI();
            updatePdfBarUI();
            fitViewExtents(); renderSidebar();
        }
        document.getElementById('floorSelect').addEventListener('change', (e) => switchFloor(e.target.value));

        function hasFloorUnsavedChanges(floor) {
            if (!floor) return false;
            if (Array.isArray(floor.espacios) && floor.espacios.some(esp => isSpaceModifiedInSession(esp))) return true;
            if (Array.isArray(floor.anotaciones) && floor.anotaciones.length > 0) return true;
            if (Array.isArray(floor.capturas) && floor.capturas.length > 0) return true;
            return false;
        }

        function hasAnyUnsavedChanges() {
            return Object.values(floorsData).some(f => hasFloorUnsavedChanges(f));
        }

        let pendingUnsavedResolver = null;

        function promptUnsavedChangesDialog(title, desc) {
            return new Promise((resolve) => {
                pendingUnsavedResolver = resolve;
                document.getElementById('unsavedModalTitle').textContent = title;
                document.getElementById('unsavedModalDesc').textContent = desc;
                document.getElementById('unsavedActionModal').classList.remove('hidden');
            });
        }

        function resolveUnsavedModal(choice) {
            document.getElementById('unsavedActionModal').classList.add('hidden');
            if (pendingUnsavedResolver) {
                const fn = pendingUnsavedResolver;
                pendingUnsavedResolver = null;
                fn(choice);
            }
        }

        function exportFloorCSVFile(floor) {
            if (!floor) return;
            const { filename, content } = buildFloorCSVData(floor);
            const blob = new Blob([encodeCSVWindows1252(content)], { type: 'text/csv;charset=windows-1252;' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = filename;
            a.click();
        }

        async function removeCurrentFloor() {
            if (!currentFloorId) return;
            const floor = floorsData[currentFloorId];
            if (hasFloorUnsavedChanges(floor)) {
                const action = await promptUnsavedChangesDialog(
                    `Cerrar CSV "${floor.nombre}" con cambios sin guardar`,
                    `La planta "${floor.nombre}" tiene datos modificados, anotaciones o capturas. ¿Quieres guardar los cambios antes de cerrarla?`
                );
                if (action === 'cancel') return;
                if (action === 'save') {
                    exportFloorCSVFile(floor);
                    await saveSessionToIndexedDB();
                }
            } else {
                if (!await askConfirm(`¿Cerrar la planta "${floor.nombre}"?`, { ok: 'Cerrar', danger: true })) return;
            }

            if (floor.pdfLayer) {
                savePdfAssociationByFloorName(floor.nombre, floor.pdfLayer);
            }
            delete floorsData[currentFloorId];
            scheduleAutosave();
            const remaining = Object.keys(floorsData);
            if (remaining.length > 0) {
                updateFloorSelectorUI(remaining[0]);
            } else {
                currentFloorId = null;
                document.getElementById('floorContainer').classList.add('hidden');
                document.getElementById('emptyState').classList.remove('hidden');
                ctxPlano.clearRect(0, 0, planoCanvas.width, planoCanvas.height);
                ctxDraw.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
                selectedSpaceIndex = -1;
                updateCaptureCounterUI();
                updatePdfBarUI();
                renderSidebar();
            }
        }

        async function requestExitApp() {
            closeVK();
            const dirtyFloors = Object.values(floorsData).filter(f => hasFloorUnsavedChanges(f));
            if (dirtyFloors.length > 0) {
                const nombres = dirtyFloors.map(f => f.nombre).join(', ');
                const action = await promptUnsavedChangesDialog(
                    'Salir de la aplicación con cambios sin guardar',
                    `Hay cambios pendientes en: ${nombres}. ¿Deseas exportar los CSV modificados y guardar copia de seguridad antes de salir?`
                );
                if (action === 'cancel') return;
                if (action === 'save') {
                    dirtyFloors.forEach(f => exportFloorCSVFile(f));
                    await saveSessionToIndexedDB();
                }
            } else if (Object.keys(floorsData).length > 0) {
                if (!await askConfirm('¿Deseas cerrar la aplicación ARCH?', { ok: 'Cerrar', danger: true })) return;
            }
            window.onbeforeunload = null;
            document.getElementById('appClosedScreen').classList.remove('hidden');
            try { window.close(); } catch (e) {}
        }

        function reopenClosedApp() {
            document.getElementById('appClosedScreen').classList.add('hidden');
        }

        window.addEventListener('beforeunload', (e) => {
            if (hasAnyUnsavedChanges()) {
                e.preventDefault();
                e.returnValue = '';
            }
        });

        function fitViewExtents() {
            if (!currentFloorId) return;
            const floor = floorsData[currentFloorId];
            const spaces = floor.espacios || [];
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            if (spaces.length > 0) {
                spaces.forEach(e => e.puntos.forEach(p => {
                    if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
                    if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
                }));
            } else if (floor.pdfLayer) {
                const pdf = floor.pdfLayer;
                const wImg = pdf.imgWidth || 1000, hImg = pdf.imgHeight || 1000;
                const t = pdf.transform || computeDefaultPdfTransform(floor, wImg, hImg);
                pdf.transform = t;
                [
                    pdfPixelToWorld(0, 0, t),
                    pdfPixelToWorld(wImg, 0, t),
                    pdfPixelToWorld(wImg, hImg, t),
                    pdfPixelToWorld(0, hImg, t)
                ].forEach(p => {
                    if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
                    if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
                });
            } else {
                return;
            }
            const vw = canvasCssW, vh = canvasCssH;
            const w = maxX - minX || 1, h = maxY - minY || 1, pad = spaces.length > 0 ? 60 : 30;
            scale = Math.min((vw - pad * 2) / w, (vh - pad * 2) / h);
            offsetX = (vw - (w * scale)) / 2 - (minX * scale); offsetY = (vh - (h * scale)) / 2 + (maxY * scale);
            redrawAll();
        }

        const toScreenX = (x) => offsetX + (x * scale);
        const toScreenY = (y) => offsetY - (y * scale);
        const toWorldX = (sx) => (sx - offsetX) / scale;
        const toWorldY = (sy) => (offsetY - sy) / scale;

        function zoomCanvas(factor) {
            const cx = canvasCssW / 2, cy = canvasCssH / 2;
            const wx = toWorldX(cx), wy = toWorldY(cy);
            scale = Math.max(0.05, Math.min(250, scale * factor));
            offsetX = cx - (wx * scale); offsetY = cy + (wy * scale); redrawAll();
        }

        function setInteractionMode(m) {
            interactionMode = m;
            document.getElementById('btnModeSelect').className = m === 'select' ? 'px-2 py-1 rounded-md text-[11px] font-medium transition-all bg-brand-600 text-white shadow-sm' : 'px-2 py-1 rounded-md text-[11px] font-medium text-slate-300 hover:text-white transition-all';
            document.getElementById('btnModeDraw').className = m === 'draw' ? 'px-2 py-1 rounded-md text-[11px] font-medium transition-all bg-brand-600 text-white shadow-sm' : 'px-2 py-1 rounded-md text-[11px] font-medium text-slate-300 hover:text-white transition-all';
            document.getElementById('drawCanvas').style.cursor = m === 'draw' ? 'crosshair' : 'grab';

            const sidebar = document.getElementById('sidebar');
            if (m === 'draw') {
                closeVK();
                if (sidebar) sidebar.classList.add('hidden');
                document.getElementById('drawToolbar').classList.remove('hidden');
                updateColorPaletteUI();
            } else {
                if (sidebar) sidebar.classList.remove('hidden');
                document.getElementById('drawToolbar').classList.add('hidden');
                eraserCursorPos = null;
            }
            resizeCanvases();
        }

        function initCanvasEvents() {
            const tgt = drawCanvas;
            const isRecentTouch = () => (Date.now() - lastTouchGestureTime) < 600;

            tgt.addEventListener('wheel', (e) => {
                e.preventDefault(); const rect = tgt.getBoundingClientRect();
                const mouseX = e.clientX - rect.left, mouseY = e.clientY - rect.top;
                const wx = toWorldX(mouseX), wy = toWorldY(mouseY);
                scale = Math.max(0.05, Math.min(250, scale * (e.deltaY < 0 ? 1.15 : 0.85)));
                offsetX = mouseX - (wx * scale); offsetY = mouseY + (wy * scale); redrawAll();
            }, { passive: false });

            tgt.addEventListener('auxclick', (e) => {
                if (e.button === 1) e.preventDefault();
            });

            tgt.addEventListener('contextmenu', (e) => e.preventDefault());   // menú contextual de la pulsación larga
            tgt.style.userSelect = tgt.style.webkitUserSelect = 'none';

            const isVkOpen = () => !document.getElementById('vkPanel').classList.contains('hidden');

            // --- Pulsación larga sobre un espacio: marcar / desmarcar como recogido ---
            const LONG_PRESS_MS = 550, LONG_PRESS_HINT_MS = 200, LONG_PRESS_SLOP = 10;
            let lpTimer = null, lpHintTimer = null, lpHoverSet = false, lpX = 0, lpY = 0;
            const spaceAtClient = (clientX, clientY) => {
                if (!currentFloorId) return -1;
                const rect = tgt.getBoundingClientRect();
                const wx = toWorldX(clientX - rect.left), wy = toWorldY(clientY - rect.top);
                const spaces = floorsData[currentFloorId].espacios;
                for (let i = 0; i < spaces.length; i++) { if (isPointInPolygon(wx, wy, spaces[i].puntos)) return i; }
                return -1;
            };
            const cancelLongPress = () => {
                clearTimeout(lpTimer); clearTimeout(lpHintTimer); lpTimer = lpHintTimer = null;
                if (lpHoverSet) { lpHoverSet = false; hoverSpaceIndex = -1; redrawAll(); }
            };
            const startLongPress = (clientX, clientY) => {
                cancelLongPress();
                if (!currentFloorId || pdfCalibState.active) return;
                const idx = spaceAtClient(clientX, clientY);
                if (idx === -1) return;
                lpX = clientX; lpY = clientY;
                // si el dedo sigue quieto, se resalta el espacio que se va a marcar
                lpHintTimer = setTimeout(() => { lpHintTimer = null; lpHoverSet = true; hoverSpaceIndex = idx; redrawAll(); }, LONG_PRESS_HINT_MS);
                lpTimer = setTimeout(() => {
                    lpTimer = null; lpHoverSet = false; hoverSpaceIndex = -1;
                    isPanning = false; touchMoved = true;   // al soltar no debe interpretarse como toque de selección
                    tgt.style.cursor = 'grab';
                    const marked = toggleRecogido(idx);
                    if (navigator.vibrate) navigator.vibrate(35);
                    const e = floorsData[currentFloorId].espacios[idx];
                    showToast(marked ? `✓ ${e.codigo} marcado como recogido` : `${e.codigo} desmarcado`, { duration: 1500 });
                }, LONG_PRESS_MS);
            };
            window.addEventListener('touchcancel', cancelLongPress);

            const handleStart = (clientX, clientY, fromTouch = false) => {
                if (isVkOpen()) return;
                const rect = tgt.getBoundingClientRect();
                const sx = clientX - rect.left, sy = clientY - rect.top;
                if (interactionMode === 'select') {
                    isPanning = true; isMiddlePan = false;
                    startPanX = clientX - offsetX; startPanY = clientY - offsetY;
                    tgt.style.cursor = 'grabbing';
                    if (fromTouch) startLongPress(clientX, clientY);
                } else if (interactionMode === 'draw') {
                    isDrawing = true;
                    if (drawTool === 'pen') {
                        saveState(true);
                        currentStroke = { color: strokeColor, width: strokeWidth, points: [{x: toWorldX(sx), y: toWorldY(sy)}] };
                    } else if (drawTool === 'eraser') {
                        saveState(true);
                        eraserCursorPos = { sx, sy };
                        erasePartialAt(toWorldX(sx), toWorldY(sy), strokeWidth);
                        redrawAll();
                    }
                }
            };

            tgt.addEventListener('mousedown', e => {
                if (isRecentTouch()) return;
                // Botón central (ruedecita del ratón pulsada): hace encuadre (pan) tanto en Explorar como en Anotar
                if (e.button === 1) {
                    e.preventDefault();
                    isPanning = true;
                    isMiddlePan = true;
                    isDrawing = false;
                    currentStroke = null;
                    startPanX = e.clientX - offsetX;
                    startPanY = e.clientY - offsetY;
                    tgt.style.cursor = 'grabbing';
                    return;
                }
                if (e.button === 0) {
                    handleStart(e.clientX, e.clientY);
                }
            });
            
            // Eventos táctiles: soporte para 1 dedo (pan/selección/dibujo) y 2 dedos (pinch-to-zoom + desplazamiento simultáneo)
            tgt.addEventListener('touchstart', e => {
                lastTouchGestureTime = Date.now();
                if (e.touches.length === 2) {
                    e.preventDefault();
                    isPinching = true;
                    wasPinching = true;
                    cancelLongPress();
                    isPanning = false;
                    isDrawing = false;
                    currentStroke = null;
                    eraserCursorPos = null;

                    const rect = tgt.getBoundingClientRect();
                    const t0 = e.touches[0], t1 = e.touches[1];
                    const midX = ((t0.clientX + t1.clientX) / 2) - rect.left;
                    const midY = ((t0.clientY + t1.clientY) / 2) - rect.top;

                    initialPinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY) || 1;
                    initialPinchScale = scale;
                    pinchWorldAnchorX = toWorldX(midX);
                    pinchWorldAnchorY = toWorldY(midY);
                } else if (e.touches.length === 1 && !wasPinching) {
                    if (interactionMode === 'draw' || pdfCalibState.active) e.preventDefault();
                    touchMoved = false;
                    touchStartSingleX = e.touches[0].clientX;
                    touchStartSingleY = e.touches[0].clientY;
                    handleStart(e.touches[0].clientX, e.touches[0].clientY, true);
                }
            }, { passive: false });

            const handleMove = (clientX, clientY) => {
                if ((lpTimer || lpHintTimer || lpHoverSet) && Math.hypot(clientX - lpX, clientY - lpY) > LONG_PRESS_SLOP) cancelLongPress();
                const rect = tgt.getBoundingClientRect();
                const sx = clientX - rect.left, sy = clientY - rect.top;
                
                if (isPanning) {
                    offsetX = clientX - startPanX; offsetY = clientY - startPanY; redrawAll();
                    return;
                } else if (interactionMode === 'draw') {
                    if (drawTool === 'eraser') {
                        eraserCursorPos = { sx, sy };
                        if (isDrawing) {
                            erasePartialAt(toWorldX(sx), toWorldY(sy), strokeWidth);
                        }
                        redrawAll();
                    } else if (isDrawing && drawTool === 'pen') {
                        currentStroke.points.push({x: toWorldX(sx), y: toWorldY(sy)}); redrawAll();
                    }
                }

                if (interactionMode === 'select' && !isPanning && !isPinching && currentFloorId) {
                    const wx = toWorldX(sx), wy = toWorldY(sy);
                    let foundHover = -1;
                    const spaces = floorsData[currentFloorId].espacios;
                    for (let i = 0; i < spaces.length; i++) {
                        if (isPointInPolygon(wx, wy, spaces[i].puntos)) { foundHover = i; break; }
                    }
                    if (foundHover !== hoverSpaceIndex) {
                        hoverSpaceIndex = foundHover; redrawAll(); updateTooltip(hoverSpaceIndex, sx, sy);
                    } else if (foundHover !== -1) {
                        const tooltip = document.getElementById('canvasTooltip');
                        tooltip.style.left = (sx + 15) + 'px'; tooltip.style.top = (sy + 15) + 'px';
                    }
                }
            };
            window.addEventListener('mousemove', e => {
                if (isRecentTouch()) return;
                handleMove(e.clientX, e.clientY);
            });
            
            window.addEventListener('touchmove', e => {
                lastTouchGestureTime = Date.now();
                if (e.touches.length === 2 && isPinching) {
                    e.preventDefault();
                    const rect = tgt.getBoundingClientRect();
                    const t0 = e.touches[0], t1 = e.touches[1];
                    const midX = ((t0.clientX + t1.clientX) / 2) - rect.left;
                    const midY = ((t0.clientY + t1.clientY) / 2) - rect.top;
                    const currentDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY) || 1;

                    const ratio = currentDist / initialPinchDist;
                    scale = Math.max(0.05, Math.min(250, initialPinchScale * ratio));
                    offsetX = midX - (pinchWorldAnchorX * scale);
                    offsetY = midY + (pinchWorldAnchorY * scale);
                    redrawAll();
                } else if (e.touches.length === 1 && !isPinching && !wasPinching && (isPanning || isDrawing)) {
                    if (interactionMode === 'draw') e.preventDefault();
                    const moveThreshold = pdfCalibState.active ? 18 : 8;
                    if (Math.hypot(e.touches[0].clientX - touchStartSingleX, e.touches[0].clientY - touchStartSingleY) > moveThreshold) {
                        touchMoved = true;
                    }
                    handleMove(e.touches[0].clientX, e.touches[0].clientY);
                }
            }, { passive: false });

            const handleEnd = (clientX, clientY, isTapCandidate = true, fromTouch = false) => {
                cancelLongPress();
                if (isVkOpen()) {
                    isPanning = false; isMiddlePan = false; isDrawing = false;
                    return;
                }
                if (pdfCalibState.active && isTapCandidate && !isMiddlePan) {
                    const rect = tgt.getBoundingClientRect();
                    const tapX = fromTouch ? touchStartSingleX : clientX;
                    const tapY = fromTouch ? touchStartSingleY : clientY;
                    registerPdfCalibrationTap(toWorldX(tapX - rect.left), toWorldY(tapY - rect.top));
                    isPanning = false;
                    return;
                }
                if (isPanning) {
                    if (interactionMode === 'select' && !isMiddlePan) {
                        const rect = tgt.getBoundingClientRect();
                        const wx = toWorldX(clientX - rect.left), wy = toWorldY(clientY - rect.top);
                        let clickedIdx = -1;
                        if(floorsData[currentFloorId]) {
                            const spaces = floorsData[currentFloorId].espacios;
                            for (let i = 0; i < spaces.length; i++) { if (isPointInPolygon(wx, wy, spaces[i].puntos)) { clickedIdx = i; break; } }
                        }
                        if(isTapCandidate && Math.hypot(clientX - (startPanX+offsetX), clientY - (startPanY+offsetY)) < 10) {
                            selectedSpaceIndex = clickedIdx; closeVK(); renderSidebar(); redrawAll();
                        }
                    }
                    tgt.style.cursor = (interactionMode === 'draw') ? 'crosshair' : 'grab';
                } else if (isDrawing && interactionMode === 'draw') {
                    if(drawTool === 'pen' && currentStroke && currentStroke.points.length > 1 && currentFloorId) { 
                        floorsData[currentFloorId].anotaciones.push(currentStroke); 
                        scheduleAutosave();
                    }
                    currentStroke = null; 
                    eraserCursorPos = null;
                    redrawAll();
                }
                isPanning = false; isMiddlePan = false; isDrawing = false;
            };
            window.addEventListener('mouseup', e => {
                if (isRecentTouch()) return;
                if(isPanning || isDrawing || pdfCalibState.active) handleEnd(e.clientX, e.clientY, true, false);
            });
            window.addEventListener('touchend', e => {
                lastTouchGestureTime = Date.now();
                if (e.touches.length < 2) {
                    isPinching = false;
                }
                if (e.touches.length === 0) {
                    if (wasPinching) {
                        wasPinching = false;
                        isPanning = false;
                        isDrawing = false;
                        touchMoved = false;
                        return;
                    }
                    if ((isPanning || isDrawing || pdfCalibState.active) && e.changedTouches.length === 1) {
                        if (pdfCalibState.active || interactionMode === 'draw') e.preventDefault();
                        const t = e.changedTouches[0];
                        handleEnd(t.clientX, t.clientY, !touchMoved, true);
                    }
                    touchMoved = false;
                }
            }, { passive: false });
            window.addEventListener('touchcancel', () => {
                lastTouchGestureTime = Date.now();
                isPinching = false;
                wasPinching = false;
                isPanning = false;
                isMiddlePan = false;
                isDrawing = false;
                touchMoved = false;
                currentStroke = null;
            });
        }

        function isPointInPolygon(wx, wy, pts) {
            let inside = false;
            for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
                if (((pts[i].y > wy) !== (pts[j].y > wy)) && (wx < (pts[j].x - pts[i].x) * (wy - pts[i].y) / (pts[j].y - pts[i].y) + pts[i].x)) inside = !inside;
            } return inside;
        }

        function updateTooltip(idx, sx, sy) {
            const tooltip = document.getElementById('canvasTooltip');
            if (idx === -1) { tooltip.classList.add('hidden'); return; }
            const esp = floorsData[currentFloorId].espacios[idx];
            tooltip.innerHTML = `<div class="text-brand-400">${escapeHtml(esp.codigo)} - ${escapeHtml(esp.nombre || esp.uso)}</div>`;
            tooltip.style.left = (sx + 15) + 'px'; tooltip.style.top = (sy + 15) + 'px';
            tooltip.classList.remove('hidden');
        }

        async function clearAnotaciones() {
            if(!currentFloorId || !await askConfirm("¿Borrar todos los trazos de esta planta?", { ok: 'Borrar', danger: true })) return;
            saveState(true); floorsData[currentFloorId].anotaciones = []; redrawAll();
        }

        let hideCollectedMarks = false;   // true mientras se genera una captura (JPG limpio)
        function spaceCentroid(esp) {
            let sx = 0, sy = 0;
            esp.puntos.forEach(p => { sx += p.x; sy += p.y; });
            return { x: sx / esp.puntos.length, y: sy / esp.puntos.length };
        }

        // --- Marcar espacios con datos de campo ya recogidos ---
        function toggleRecogido(idx = selectedSpaceIndex) {
            if (!currentFloorId || idx < 0) return false;
            const esp = floorsData[currentFloorId].espacios[idx];
            if (!esp) return false;
            saveState(true);   // permite deshacer
            esp.recogido = !esp.recogido;
            esp.recogidoAt = esp.recogido ? Date.now() : null;
            scheduleAutosave();
            if (selectedSpaceIndex === -1 || selectedSpaceIndex === idx) renderSidebar();
            redrawAll();
            return esp.recogido;
        }

        let _redrawPending = false;
        function redrawAll() {   // agrupa llamadas múltiples en un único repintado por frame
            if (_redrawPending) return;
            _redrawPending = true;
            requestAnimationFrame(() => { _redrawPending = false; redrawAllNow(); });
        }
        function redrawAllNow() {
            ctxPlano.setTransform(1, 0, 0, 1, 0, 0);
            ctxDraw.setTransform(1, 0, 0, 1, 0, 0);
            ctxPlano.clearRect(0, 0, planoCanvas.width, planoCanvas.height);
            ctxDraw.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
            if (!currentFloorId) return;

            ctxPlano.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctxDraw.setTransform(dpr, 0, 0, dpr, 0, 0);

            drawPdfUnderlay();

            if (floorsData[currentFloorId].csvVisible === false) {
                drawAnotaciones();
                return;
            }

            const spaces = floorsData[currentFloorId].espacios;
            spaces.forEach((esp, idx) => {
                if (esp.puntos.length < 3) return;
                ctxPlano.beginPath(); ctxPlano.moveTo(toScreenX(esp.puntos[0].x), toScreenY(esp.puntos[0].y));
                for (let i = 1; i < esp.puntos.length; i++) ctxPlano.lineTo(toScreenX(esp.puntos[i].x), toScreenY(esp.puntos[i].y));
                ctxPlano.closePath();

                const baseColor = COLORES_USO[(esp.uso || "DEFAULT").toUpperCase()] || COLORES_USO["DEFAULT"];
                const isSelected = (idx === selectedSpaceIndex);
                const isHovered = (idx === hoverSpaceIndex);

                ctxPlano.fillStyle = baseColor;
                ctxPlano.globalAlpha = isSelected ? 0.9 : (isHovered ? 0.6 : 0.35);
                ctxPlano.fill(); ctxPlano.globalAlpha = 1.0;
                const marked = !!esp.recogido && !hideCollectedMarks;
                ctxPlano.lineWidth = isSelected ? 3 : (isHovered ? 2 : (marked ? 1.5 : 1));
                ctxPlano.strokeStyle = isSelected ? "#38bdf8" : (isHovered ? "#f8fafc" : (marked ? "rgba(52,211,153,0.9)" : "#475569"));
                ctxPlano.stroke();

                const labelFontSize = Math.round(Math.max(9, Math.min(14, scale * 0.7)));
                if(scale > 1.8 || isSelected || isHovered) {
                    let sumX = 0, sumY = 0; esp.puntos.forEach(p => { sumX += p.x; sumY += p.y; });
                    const cx = Math.round(toScreenX(sumX / esp.puntos.length));
                    const cy = Math.round(toScreenY(sumY / esp.puntos.length));
                    
                    ctxPlano.textAlign = "center";
                    ctxPlano.textBaseline = "middle";
                    ctxPlano.fillStyle = "#ffffff";
                    ctxPlano.font = `700 ${labelFontSize}px Inter, sans-serif`;
                    ctxPlano.fillText(esp.codigo, cx, cy - Math.round(labelFontSize * 0.65));
                    
                    const subFontSize = Math.max(8, Math.round(labelFontSize * 0.8));
                    ctxPlano.font = `600 ${subFontSize}px Inter, sans-serif`;
                    ctxPlano.fillStyle = "#e2e8f0";
                    ctxPlano.fillText(esp.uso, cx, cy + Math.round(labelFontSize * 0.55));
                }

                // Marca sutil de "datos recogidos": punto al alejar, tick junto al código al acercar
                if (marked) {
                    const c = spaceCentroid(esp);
                    const mx = Math.round(toScreenX(c.x)), my = Math.round(toScreenY(c.y));
                    ctxPlano.save();
                    ctxPlano.strokeStyle = ctxPlano.fillStyle = "#34d399";
                    if (scale > 1.8 || isSelected || isHovered) {
                        ctxPlano.font = `700 ${labelFontSize}px Inter, sans-serif`;
                        const tw = ctxPlano.measureText(esp.codigo).width;
                        const s2 = Math.max(5, labelFontSize * 0.55);
                        const tx = mx + tw / 2 + 5, ty = my - Math.round(labelFontSize * 0.65);
                        ctxPlano.lineWidth = 2; ctxPlano.lineCap = 'round'; ctxPlano.lineJoin = 'round';
                        ctxPlano.beginPath();
                        ctxPlano.moveTo(tx, ty); ctxPlano.lineTo(tx + s2 * 0.4, ty + s2 * 0.45); ctxPlano.lineTo(tx + s2, ty - s2 * 0.5);
                        ctxPlano.stroke();
                    } else {
                        ctxPlano.globalAlpha = 0.9;
                        ctxPlano.beginPath(); ctxPlano.arc(mx, my, 3.5, 0, Math.PI * 2); ctxPlano.fill();
                    }
                    ctxPlano.restore();
                }
            });

            const anotaciones = floorsData[currentFloorId].anotaciones || [];
            const strokes = isDrawing && drawTool === 'pen' && currentStroke ? [...anotaciones, currentStroke] : anotaciones;
            ctxDraw.lineCap = 'round'; ctxDraw.lineJoin = 'round';
            strokes.forEach(s => {
                if(!s || !s.points || s.points.length < 2) return;
                ctxDraw.lineWidth = s.width || 4; ctxDraw.strokeStyle = s.color || '#ef4444';
                ctxDraw.beginPath(); ctxDraw.moveTo(toScreenX(s.points[0].x), toScreenY(s.points[0].y));
                for(let i=1; i<s.points.length; i++) ctxDraw.lineTo(toScreenX(s.points[i].x), toScreenY(s.points[i].y));
                ctxDraw.stroke();
            });

            if (interactionMode === 'draw' && drawTool === 'eraser' && eraserCursorPos) {
                ctxDraw.beginPath();
                ctxDraw.arc(eraserCursorPos.sx, eraserCursorPos.sy, strokeWidth, 0, Math.PI * 2);
                ctxDraw.fillStyle = 'rgba(244, 63, 94, 0.25)';
                ctxDraw.fill();
                ctxDraw.lineWidth = 1.5;
                ctxDraw.strokeStyle = '#f43f5e';
                ctxDraw.stroke();
            }
        }

        function dataURLtoBlob(dataurl) {
            const arr = dataurl.split(',');
            const mime = arr[0].match(/:(.*?);/)[1];
            const bstr = atob(arr[1]);
            let n = bstr.length;
            const u8arr = new Uint8Array(n);
            while (n--) {
                u8arr[n] = bstr.charCodeAt(n);
            }
            return new Blob([u8arr], { type: mime });
        }

        function exportCanvasJPG() {
            if (!currentFloorId) return;
            const floor = floorsData[currentFloorId];
            if (!floor.capturas) floor.capturas = [];

            hideCollectedMarks = true; redrawAllNow();   // lienzo al día y sin marcas de recogida
            const exp = document.createElement('canvas');
            exp.width = planoCanvas.width; exp.height = planoCanvas.height;
            const ctx = exp.getContext('2d');
            ctx.fillStyle = '#020617'; 
            ctx.fillRect(0, 0, exp.width, exp.height);
            ctx.drawImage(planoCanvas, 0, 0); ctx.drawImage(drawCanvas, 0, 0);
            hideCollectedMarks = false; redrawAll();
            
            const dataUrl = exp.toDataURL('image/jpeg', 0.92);
            const capNum = (floor.capturas.length + 1).toString().padStart(2, '0');
            const safeName = (floor.nombre || "Plano").replace(/\s+/g, '_');
            const filename = `Plano_Anotado_${safeName}_${capNum}.jpg`;
            const blob = dataURLtoBlob(dataUrl);
            const file = new File([blob], filename, { type: 'image/jpeg' });

            floor.capturas.push({
                name: filename,
                b64: dataUrl,
                blob: blob,
                file: file,
                timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
            });

            scheduleAutosave();
            updateCaptureCounterUI();
            if (selectedSpaceIndex === -1) renderSidebar();

            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = filename;
            a.click();
        }

        function deleteCapture(idx) {
            if (!currentFloorId || !floorsData[currentFloorId].capturas) return;
            floorsData[currentFloorId].capturas.splice(idx, 1);
            scheduleAutosave();
            updateCaptureCounterUI();
            renderSidebar();
        }

        // --- CONSTRUCCIÓN DEL CSV DE MATRIZ PARA UNA PLANTA ---
        function buildFloorCSVData(floor) {
            let headers = ["Codigo", "Uso", "Nombre", "Cod_REAL", "SIGMA", "BULLET", "Cod_IT", "Area_m2", "Aforo_Real", "MinX", "MinY", "MaxX", "MaxY", "Puntos"];
            let flatEquip = [];

            Object.keys(CAT_EQUIP).forEach(cat => {
                const catPrefix = cat.replace(/ /g, '_');
                CAT_EQUIP[cat].forEach(item => {
                    const itemClean = item.replace(/ /g, '_');
                    const fullHeader = `${catPrefix}_${itemClean}`;
                    headers.push(fullHeader);
                    flatEquip.push({ rawKey: makeEquipKey(cat, item) }); 
                });
            });

            let csv = headers.join(";") + "\n";

            floor.espacios.forEach(esp => {
                let row = [];
                row.push(esp.codigo || ""); row.push(esp.uso || ""); row.push(esp.nombre || ""); row.push(esp.codReal || "");
                row.push(esp.sigma || ""); row.push(esp.bul || ""); row.push(esp.codIt || ""); row.push((esp.area || 0).toFixed(2).replace('.',',')); row.push(esp.ocuReal || 0);
                
                let minX=0, minY=0, maxX=0, maxY=0;
                if(esp.puntos && esp.puntos.length>0){
                    minX = Math.min(...esp.puntos.map(p=>p.x)); maxX = Math.max(...esp.puntos.map(p=>p.x));
                    minY = Math.min(...esp.puntos.map(p=>p.y)); maxY = Math.max(...esp.puntos.map(p=>p.y));
                }
                row.push(minX.toFixed(2).replace('.',',')); row.push(minY.toFixed(2).replace('.',','));
                row.push(maxX.toFixed(2).replace('.',',')); row.push(maxY.toFixed(2).replace('.',','));
                row.push(esp.puntosStr || "");

                flatEquip.forEach(eq => {
                    let qty = esp.equipamiento[eq.rawKey] || 0;
                    row.push(qty);
                });
                csv += row.join(";") + "\n";
            });

            return {
                filename: `Export_Matriz_${floor.nombre}.csv`,
                content: csv
            };
        }

        function getAllMatrixFiles() {
            return Object.values(floorsData).map(floor => {
                const { filename, content } = buildFloorCSVData(floor);
                const blob = new Blob([encodeCSVWindows1252(content)], { type: 'text/csv;charset=windows-1252;' });
                const file = new File([blob], filename, { type: 'text/csv' });
                return { filename, content, blob, file };
            });
        }

        function getAllCaptureFiles() {
            const list = [];
            Object.values(floorsData).forEach(floor => {
                if (floor.capturas && floor.capturas.length > 0) {
                    floor.capturas.forEach(cap => {
                        if (!cap.blob && cap.b64) {
                            cap.blob = dataURLtoBlob(cap.b64);
                            cap.file = new File([cap.blob], cap.name, { type: 'image/jpeg' });
                        }
                        list.push(cap);
                    });
                }
            });
            return list;
        }

        function isMobileOrTabletDevice() {
            const ua = navigator.userAgent || '';
            const isTouchMac = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
            return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) || isTouchMac;
        }

        // --- ESTRUCTURACIÓN Y MAQUETACIÓN DEL REPORTE POR CORREO ---
        function collectStructuredReportData() {
            const floors = Object.values(floorsData);
            const fechaStr = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
            const roleLabel = currentSessionUser.role === 'admin' ? 'Administrador' : (currentSessionUser.role === 'collaborator' ? 'Colaborador' : 'Equipo Campo');
            const autorStr = currentSessionUser ? `${currentSessionUser.name} (${roleLabel})` : 'Equipo Campo';

            let totalChangesCount = 0;
            let totalSpacesModified = 0;
            let totalPhotosAdded = 0;
            let totalCaptures = 0;

            const floorReports = floors.map(floor => {
                const modifiedSpaces = [];
                floor.espacios.forEach(esp => {
                    const init = esp._initial || {};
                    const changes = [];

                    if (esp.uso !== init.uso) {
                        changes.push({ type: 'field', label: 'Uso', oldVal: init.uso, newVal: esp.uso, text: `Uso: ${init.uso} → ${esp.uso}` });
                    }
                    if ((esp.nombre || "") !== (init.nombre || "")) {
                        changes.push({ type: 'field', label: 'Nombre', oldVal: init.nombre || '(vacío)', newVal: esp.nombre || '(vacío)', text: `Nombre: "${init.nombre || '(vacío)'}" → "${esp.nombre || '(vacío)'}"` });
                    }
                    if ((esp.ocuReal || 0) !== (init.ocuReal || 0)) {
                        changes.push({ type: 'field', label: 'Aforo Real', oldVal: `${init.ocuReal || 0} pers.`, newVal: `${esp.ocuReal || 0} pers.`, text: `Aforo Real: ${init.ocuReal || 0} → ${esp.ocuReal || 0} pers.` });
                    }
                    if ((esp.codReal || "") !== (init.codReal || "")) {
                        changes.push({ type: 'field', label: 'Cód. REAL', oldVal: init.codReal || '-', newVal: esp.codReal || '-', text: `Cód. REAL: ${init.codReal || '-'} → ${esp.codReal || '-'}` });
                    }
                    if ((esp.codIt || "") !== (init.codIt || "")) {
                        changes.push({ type: 'field', label: 'Cód. IT', oldVal: init.codIt || '-', newVal: esp.codIt || '-', text: `Cód. IT: ${init.codIt || '-'} → ${esp.codIt || '-'}` });
                    }
                    if ((esp.sigma || "") !== (init.sigma || "")) {
                        changes.push({ type: 'field', label: 'SIGMA', oldVal: init.sigma || '-', newVal: esp.sigma || '-', text: `SIGMA: ${init.sigma || '-'} → ${esp.sigma || '-'}` });
                    }
                    if ((esp.bul || "") !== (init.bul || "")) {
                        changes.push({ type: 'field', label: 'BULLET', oldVal: init.bul || '-', newVal: esp.bul || '-', text: `BULLET: ${init.bul || '-'} → ${esp.bul || '-'}` });
                    }

                    const initEq = init.equipamiento || {};
                    const currEq = esp.equipamiento || {};
                    const allEqKeys = new Set([...Object.keys(initEq), ...Object.keys(currEq)]);

                    allEqKeys.forEach(k => {
                        const oldQty = initEq[k] || 0;
                        const newQty = currEq[k] || 0;
                        if (oldQty !== newQty) {
                            const diff = newQty - oldQty;
                            const sign = diff > 0 ? `+${diff}` : `${diff}`;
                            const dispLabel = formatEquipKeyLabel(k);
                            changes.push({
                                type: 'equip',
                                label: dispLabel,
                                oldVal: `${oldQty} uds.`,
                                newVal: `${newQty} uds. (${sign})`,
                                diff: diff,
                                text: `Equipamiento [${dispLabel}]: ${oldQty} → ${newQty} uds. (${sign})`
                            });
                        }
                    });

                    if (esp.fotos && esp.fotos.length > 0) {
                        totalPhotosAdded += esp.fotos.length;
                        const nombresFotos = esp.fotos.map(f => f.name).join(', ');
                        changes.push({
                            type: 'photo',
                            label: `Fotografías (${esp.fotos.length})`,
                            oldVal: '-',
                            newVal: nombresFotos,
                            text: `Fotos nuevas (${esp.fotos.length}): ${nombresFotos}`
                        });
                    }

                    if (changes.length > 0) {
                        totalSpacesModified++;
                        totalChangesCount += changes.length;
                        modifiedSpaces.push({
                            codigo: esp.codigo,
                            nombre: esp.nombre || esp.uso,
                            uso: esp.uso,
                            area: (esp.area || 0).toFixed(2),
                            changes
                        });
                    }
                });

                const strokesCount = (floor.anotaciones || []).length;
                if (strokesCount > 0) totalChangesCount++;

                const captures = floor.capturas || [];
                if (captures.length > 0) {
                    totalCaptures += captures.length;
                    totalChangesCount += captures.length;
                }

                return {
                    nombre: floor.nombre,
                    totalEspacios: floor.espacios.length,
                    modifiedSpaces,
                    strokesCount,
                    captures
                };
            });

            return {
                fechaStr,
                autorStr,
                floorsCount: floors.length,
                totalChangesCount,
                totalSpacesModified,
                totalPhotosAdded,
                totalCaptures,
                floorReports
            };
        }

        function generateChangesReportText() {
            const data = collectStructuredReportData();
            if (data.floorsCount === 0) return "No hay planos cargados actualmente en la sesión.";

            const sep = "────────────────────────────";
            let lines = [
                "INFORME DE ACTUALIZACIÓN DE INVENTARIO Y ESPACIOS",
                sep,
                `Fecha:    ${data.fechaStr}`,
                `Técnico:  ${data.autorStr}`,
                `Resumen:  ${data.floorsCount} planta/s · ${data.totalSpacesModified} espacio/s editado/s · ${data.totalChangesCount} cambio/s`,
                ""
            ];

            data.floorReports.forEach(fr => {
                lines.push(`■ PLANTA: ${fr.nombre.toUpperCase()}`);
                lines.push(sep);

                const hasFloorActivity = fr.modifiedSpaces.length > 0 || fr.strokesCount > 0 || fr.captures.length > 0;
                if (!hasFloorActivity) {
                    lines.push("  Sin modificaciones registradas en esta planta.");
                    lines.push("");
                    return;
                }

                fr.modifiedSpaces.forEach(sp => {
                    lines.push("");
                    lines.push(`▸ ${sp.codigo} · ${sp.nombre} (${sp.area} m²)`);
                    sp.changes.forEach(ch => {
                        lines.push(`    • ${ch.text}`);
                    });
                });

                if (fr.strokesCount > 0 || fr.captures.length > 0) {
                    lines.push("");
                    lines.push("▸ Anotaciones y Capturas de Plano");
                    if (fr.strokesCount > 0) {
                        lines.push(`    • Trazos gráficos dibujados sobre plano: ${fr.strokesCount}`);
                    }
                    if (fr.captures.length > 0) {
                        lines.push(`    • Capturas JPG exportadas (${fr.captures.length}): ${fr.captures.map(c => c.name).join(', ')}`);
                    }
                }
                lines.push("");
            });

            if (data.totalChangesCount === 0) {
                lines.push("NOTA: No se detectaron cambios respecto a los archivos CSV originales.");
                lines.push("");
            }

            const includeMatrices = document.getElementById('chkAttachMatrices')?.checked;
            const includeCaptures = document.getElementById('chkAttachCaptures')?.checked;
            const includeHtml = document.getElementById('chkAttachHtmlReport')?.checked;
            const allCaptures = getAllCaptureFiles();
            const attachedItems = [];

            if (includeMatrices && data.floorsCount > 0) {
                data.floorReports.forEach(f => attachedItems.push(`Export_Matriz_${f.nombre}.csv`));
            }
            if (includeCaptures && allCaptures.length > 0) {
                allCaptures.forEach(c => attachedItems.push(c.name));
            }
            if (includeHtml && data.floorsCount > 0) {
                const fecha = new Date().toISOString().split('T')[0];
                attachedItems.push(`Informe_Cambios_${fecha}.html`);
            }

            if (attachedItems.length > 0) {
                lines.push("■ ARCHIVOS ADJUNTOS DEL REPORTE");
                lines.push(sep);
                attachedItems.forEach(name => lines.push(`  • ${name}`));
            }

            return lines.join("\n");
        }

        function escapeHtml(str) {
            return String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        function generateFormattedReportFragmentHTML() {
            const data = collectStructuredReportData();
            if (data.floorsCount === 0) {
                return `<p style="color:#94a3b8;font-family:sans-serif;">No hay planos cargados actualmente en la sesión.</p>`;
            }

            const floorsHtml = data.floorReports.map(fr => {
                const hasActivity = fr.modifiedSpaces.length > 0 || fr.strokesCount > 0 || fr.captures.length > 0;
                const spacesHtml = fr.modifiedSpaces.map(sp => {
                    const rowsHtml = sp.changes.map(ch => {
                        let badgeColor = '#0284c7';
                        let badgeBg = '#e0f2fe';
                        if (ch.type === 'equip') {
                            badgeColor = ch.diff > 0 ? '#15803d' : '#b91c1c';
                            badgeBg = ch.diff > 0 ? '#dcfce7' : '#fee2e2';
                        } else if (ch.type === 'photo') {
                            badgeColor = '#6d28d9';
                            badgeBg = '#ede9fe';
                        }
                        return `
                            <tr>
                                <td style="padding:6px 10px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#334155;width:32%;font-size:12px;">${escapeHtml(ch.label)}</td>
                                <td style="padding:6px 10px;border-bottom:1px solid #e2e8f0;color:#64748b;width:30%;font-size:12px;">${escapeHtml(ch.oldVal)}</td>
                                <td style="padding:6px 10px;border-bottom:1px solid #e2e8f0;font-weight:700;color:${badgeColor};font-size:12px;">
                                    <span style="background:${badgeBg};color:${badgeColor};padding:2px 7px;border-radius:6px;display:inline-block;">${escapeHtml(ch.newVal)}</span>
                                </td>
                            </tr>`;
                    }).join('');

                    return `
                        <div style="margin-bottom:14px;border:1px solid #cbd5e1;border-radius:8px;overflow:hidden;background:#ffffff;">
                            <div style="background:#f1f5f9;padding:8px 12px;border-bottom:1px solid #cbd5e1;font-size:13px;font-weight:700;color:#0f172a;">
                                <span style="color:#0284c7;font-family:monospace;">${escapeHtml(sp.codigo)}</span> — ${escapeHtml(sp.nombre)}
                                <span style="float:right;font-weight:600;color:#475569;font-size:11px;">${escapeHtml(sp.uso)} · ${escapeHtml(sp.area)} m²</span>
                            </div>
                            <table style="width:100%;border-collapse:collapse;">
                                <thead>
                                    <tr style="background:#f8fafc;text-align:left;font-size:10px;text-transform:uppercase;color:#64748b;">
                                        <th style="padding:5px 10px;border-bottom:1px solid #e2e8f0;">Campo / Elemento</th>
                                        <th style="padding:5px 10px;border-bottom:1px solid #e2e8f0;">Anterior</th>
                                        <th style="padding:5px 10px;border-bottom:1px solid #e2e8f0;">Actualizado</th>
                                    </tr>
                                </thead>
                                <tbody>${rowsHtml}</tbody>
                            </table>
                        </div>`;
                }).join('');

                const notesHtml = (fr.strokesCount > 0 || fr.captures.length > 0) ? `
                    <div style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:8px;padding:8px 12px;font-size:12px;color:#312e81;margin-top:8px;">
                        <strong>Anotaciones sobre plano:</strong>
                        ${fr.strokesCount > 0 ? `<div style="margin-top:3px;">• ${fr.strokesCount} trazos gráficos dibujados sobre el plano.</div>` : ''}
                        ${fr.captures.length > 0 ? `<div style="margin-top:3px;">• Capturas JPG exportadas: <strong>${escapeHtml(fr.captures.map(c => c.name).join(', '))}</strong></div>` : ''}
                    </div>` : '';

                return `
                    <div style="margin-bottom:20px;">
                        <h3 style="margin:0 0 10px 0;padding:7px 12px;background:#0f172a;color:#ffffff;border-radius:8px;font-size:13px;letter-spacing:0.3px;">
                            PLANTA: ${escapeHtml(fr.nombre.toUpperCase())}
                        </h3>
                        ${hasActivity ? (spacesHtml + notesHtml) : `<p style="margin:0;padding:10px 12px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;color:#64748b;font-size:12px;">Sin modificaciones registradas en esta planta.</p>`}
                    </div>`;
            }).join('');

            return `
                <div style="font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;max-width:740px;margin:0 auto;color:#0f172a;background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden;">
                    <div style="background:linear-gradient(135deg,#0f172a,#0369a1);color:#ffffff;padding:18px 20px;">
                        <div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#bae6fd;font-weight:700;">ARCH Field App · Reporte de Campo</div>
                        <h2 style="margin:4px 0 8px 0;font-size:18px;font-weight:700;">Informe de Actualización de Inventario y Espacios</h2>
                        <div style="font-size:12px;color:#e2e8f0;">
                            <strong>Fecha:</strong> ${escapeHtml(data.fechaStr)} &nbsp;|&nbsp; <strong>Realizado por:</strong> ${escapeHtml(data.autorStr)}
                        </div>
                    </div>
                    <div style="padding:16px 20px;background:#f8fafc;border-bottom:1px solid #e2e8f0;">
                        <table style="width:100%;border-collapse:collapse;text-align:center;">
                            <tr>
                                <td style="padding:6px;background:#ffffff;border:1px solid #cbd5e1;border-radius:8px;width:25%;">
                                    <div style="font-size:10px;color:#64748b;text-transform:uppercase;font-weight:700;">Plantas</div>
                                    <div style="font-size:16px;font-weight:800;color:#0f172a;">${data.floorsCount}</div>
                                </td>
                                <td style="width:2%;"></td>
                                <td style="padding:6px;background:#ffffff;border:1px solid #cbd5e1;border-radius:8px;width:25%;">
                                    <div style="font-size:10px;color:#64748b;text-transform:uppercase;font-weight:700;">Espacios Editados</div>
                                    <div style="font-size:16px;font-weight:800;color:#0284c7;">${data.totalSpacesModified}</div>
                                </td>
                                <td style="width:2%;"></td>
                                <td style="padding:6px;background:#ffffff;border:1px solid #cbd5e1;border-radius:8px;width:25%;">
                                    <div style="font-size:10px;color:#64748b;text-transform:uppercase;font-weight:700;">Cambios</div>
                                    <div style="font-size:16px;font-weight:800;color:#059669;">${data.totalChangesCount}</div>
                                </td>
                                <td style="width:2%;"></td>
                                <td style="padding:6px;background:#ffffff;border:1px solid #cbd5e1;border-radius:8px;width:25%;">
                                    <div style="font-size:10px;color:#64748b;text-transform:uppercase;font-weight:700;">Fotos / Planos</div>
                                    <div style="font-size:16px;font-weight:800;color:#7c3aed;">${data.totalPhotosAdded + data.totalCaptures}</div>
                                </td>
                            </tr>
                        </table>
                    </div>
                    <div style="padding:18px 20px;">
                        ${floorsHtml}
                    </div>
                </div>`;
        }

        function generateFullReportHTMLFile() {
            const fecha = new Date().toISOString().split('T')[0];
            const fragment = generateFormattedReportFragmentHTML();
            const fullHtml = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Informe de Cambios ${fecha}</title></head><body style="margin:0;padding:20px;background:#e2e8f0;">${fragment}</body></html>`;
            const filename = `Informe_Cambios_${fecha}.html`;
            const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
            const file = new File([blob], filename, { type: 'text/html' });
            return { filename, blob, file };
        }

        function switchReportPreviewTab(tab) {
            const formattedDiv = document.getElementById('emailFormattedPreview');
            const plainArea = document.getElementById('emailBodyPreview');
            const btnFmt = document.getElementById('btnPreviewFormatted');
            const btnPln = document.getElementById('btnPreviewPlain');

            if (tab === 'formatted') {
                formattedDiv.classList.remove('hidden');
                plainArea.classList.add('hidden');
                btnFmt.className = 'px-2 py-0.5 rounded font-bold bg-brand-600 text-white';
                btnPln.className = 'px-2 py-0.5 rounded font-bold text-slate-300 hover:text-white';
            } else {
                plainArea.classList.remove('hidden');
                formattedDiv.classList.add('hidden');
                btnPln.className = 'px-2 py-0.5 rounded font-bold bg-brand-600 text-white';
                btnFmt.className = 'px-2 py-0.5 rounded font-bold text-slate-300 hover:text-white';
            }
        }

        function refreshReportPreviews() {
            document.getElementById('emailBodyPreview').value = generateChangesReportText();
            document.getElementById('emailFormattedPreview').innerHTML = generateFormattedReportFragmentHTML();
        }

        function openEmailReportModal() {
            const floors = Object.values(floorsData);
            const allCaptures = getAllCaptureFiles();

            const badge = document.getElementById('matrixBadgeCount');
            const listDiv = document.getElementById('matrixFilesList');
            const capBadge = document.getElementById('capturesBadgeCount');
            const capListDiv = document.getElementById('capturesFilesList');

            badge.textContent = `${floors.length} ${floors.length === 1 ? 'archivo' : 'archivos'}`;
            listDiv.textContent = floors.length > 0 
                ? floors.map(f => `Export_Matriz_${f.nombre}.csv`).join(' | ') 
                : 'Ningún plano cargado.';

            capBadge.textContent = `${allCaptures.length} ${allCaptures.length === 1 ? 'captura' : 'capturas'}`;
            capListDiv.textContent = allCaptures.length > 0
                ? allCaptures.map(c => c.name).join(' | ')
                : 'Ninguna captura JPG realizada (usa 📸 JPG al anotar).';

            const isMobile = isMobileOrTabletDevice();
            const devBanner = document.getElementById('deviceDetectionBanner');
            const badgeMobile = document.getElementById('badgeRecommendedMobile');
            const badgePC = document.getElementById('badgeRecommendedPC');
            const btnMobile = document.getElementById('btnShareNative');
            const btnPC = document.getElementById('btnSendDesktop');

            if (isMobile) {
                devBanner.innerHTML = `<span class="text-emerald-400">📱 Dispositivo detectado: Tablet / Móvil</span><span class="text-[10px] text-slate-400">Pulsa el botón verde</span>`;
                badgeMobile.classList.remove('hidden');
                badgePC.classList.add('hidden');
                btnMobile.classList.add('ring-2', 'ring-emerald-400');
                btnPC.classList.remove('ring-2', 'ring-amber-400');
            } else {
                devBanner.innerHTML = `<span class="text-amber-400">💻 Dispositivo detectado: PC / Ordenador</span><span class="text-[10px] text-slate-400">Pulsa el botón ámbar</span>`;
                badgePC.classList.remove('hidden');
                badgeMobile.classList.add('hidden');
                btnPC.classList.add('ring-2', 'ring-amber-400');
                btnMobile.classList.remove('ring-2', 'ring-emerald-400');
            }

            document.getElementById('chkAttachMatrices').onchange = refreshReportPreviews;
            document.getElementById('chkAttachCaptures').onchange = refreshReportPreviews;
            document.getElementById('chkAttachHtmlReport').onchange = refreshReportPreviews;

            refreshReportPreviews();
            switchReportPreviewTab('formatted');
            document.getElementById('emailModal').classList.remove('hidden');
        }

        function closeEmailReportModal() {
            document.getElementById('emailModal').classList.add('hidden');
        }

        function copyReportToClipboard() {
            const text = document.getElementById('emailBodyPreview').value;
            navigator.clipboard.writeText(text).then(() => {
                alert("¡Texto del informe copiado al portapapeles!");
            });
        }

        async function copyFormattedReportToClipboard() {
            const plainText = document.getElementById('emailBodyPreview').value;
            const htmlContent = generateFormattedReportFragmentHTML();
            try {
                if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
                    const item = new ClipboardItem({
                        'text/html': new Blob([htmlContent], { type: 'text/html' }),
                        'text/plain': new Blob([plainText], { type: 'text/plain' })
                    });
                    await navigator.clipboard.write([item]);
                    alert("¡Informe maquetado copiado! Pégalo directamente dentro del cuerpo de tu correo.");
                } else {
                    await navigator.clipboard.writeText(plainText);
                    alert("Informe copiado al portapapeles.");
                }
            } catch (e) {
                await navigator.clipboard.writeText(plainText);
                alert("Informe copiado al portapapeles.");
            }
        }

        async function shareEmailWithAttachments() {
            const recipient = document.getElementById('emailRecipientInput').value.trim();
            if (recipient) localStorage.setItem('arch_report_email', recipient);

            const bodyText = document.getElementById('emailBodyPreview').value;
            const fecha = new Date().toISOString().split('T')[0];
            const includeMatrices = document.getElementById('chkAttachMatrices').checked;
            const includeCaptures = document.getElementById('chkAttachCaptures').checked;
            const includeHtml = document.getElementById('chkAttachHtmlReport').checked;

            const filesList = [];
            if (includeMatrices && Object.keys(floorsData).length > 0) {
                filesList.push(...getAllMatrixFiles().map(m => m.file));
            }
            if (includeCaptures) {
                filesList.push(...getAllCaptureFiles().map(c => c.file));
            }
            if (includeHtml && Object.keys(floorsData).length > 0) {
                filesList.push(generateFullReportHTMLFile().file);
            }

            if (!navigator.share || (filesList.length > 0 && (!navigator.canShare || !navigator.canShare({ files: filesList })))) {
                alert("Este navegador o modo de apertura local (file://) no permite adjuntar archivos directamente desde la web.\n\nUsa el botón '💻 PC / Ordenador' para descargar los archivos y abrir tu gestor de correo.");
                return;
            }

            try {
                const shareData = {
                    title: `Reporte de Cambios en Planos - ${fecha}`,
                    text: (recipient ? `Para: ${recipient}\n\n` : '') + bodyText
                };
                if (filesList.length > 0) {
                    shareData.files = filesList;
                }
                await navigator.share(shareData);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    alert("No se pudo compartir directamente: " + err.message);
                }
            }
        }

        function sendEmailClient() {
            const recipient = document.getElementById('emailRecipientInput').value.trim();
            if (recipient) {
                localStorage.setItem('arch_report_email', recipient);
            }
            const bodyText = document.getElementById('emailBodyPreview').value;
            const fecha = new Date().toISOString().split('T')[0];
            const includeMatrices = document.getElementById('chkAttachMatrices').checked;
            const includeCaptures = document.getElementById('chkAttachCaptures').checked;
            const includeHtml = document.getElementById('chkAttachHtmlReport').checked;

            const filesToDownload = [];
            if (includeMatrices && Object.keys(floorsData).length > 0) {
                getAllMatrixFiles().forEach(m => filesToDownload.push({ blob: m.blob, filename: m.filename }));
            }
            if (includeCaptures) {
                getAllCaptureFiles().forEach(c => filesToDownload.push({ blob: c.blob, filename: c.name }));
            }
            if (includeHtml && Object.keys(floorsData).length > 0) {
                const htmlRep = generateFullReportHTMLFile();
                filesToDownload.push({ blob: htmlRep.blob, filename: htmlRep.filename });
            }

            filesToDownload.forEach((item, index) => {
                setTimeout(() => {
                    const a = document.createElement('a');
                    a.href = URL.createObjectURL(item.blob);
                    a.download = item.filename;
                    a.click();
                }, index * 250);
            });

            const subject = encodeURIComponent(`Reporte de Cambios en Planos - ${fecha}`);
            const body = encodeURIComponent(bodyText);
            
            setTimeout(() => {
                window.location.href = `mailto:${encodeURIComponent(recipient)}?subject=${subject}&body=${body}`;
            }, filesToDownload.length > 0 ? 350 : 0);
        }

        function renderSidebar() {
            const container = document.getElementById('sidebarContent');
            if (!currentFloorId) return;

            const prevSidebarScroll = container.scrollTop;
            const prevEquipEl = document.getElementById('equipListScroll');
            const prevEquipScroll = prevEquipEl ? prevEquipEl.scrollTop : 0;
            const isSameSpace = (prevRenderedFloorId === currentFloorId && prevRenderedSpaceIndex === selectedSpaceIndex);
            const isSameEquipCat = isSameSpace && (prevRenderedEquipCat === activeEquipFilter);

            const floor = floorsData[currentFloorId];
            if (selectedSpaceIndex === -1) {
                equipSortSnapshot = { floorId: null, spaceIndex: -1, activeKeys: new Set() };
                const capturas = floor.capturas || [];
                const totalEsp = floor.espacios.length;
                const doneEsp = floor.espacios.filter(e => e.recogido).length;
                const pctEsp = totalEsp ? Math.round(doneEsp * 100 / totalEsp) : 0;
                const progresoHTML = totalEsp ? `
                        <div class="space-y-1.5">
                            <div class="flex justify-between items-center text-[11px] text-slate-400">
                                <span>Recogidos</span><span class="font-mono font-bold text-emerald-400">${doneEsp} / ${totalEsp}</span>
                            </div>
                            <div class="h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full bg-emerald-500" style="width:${pctEsp}%"></div></div>
                            ${doneEsp === totalEsp ? `<div class="text-[11px] font-bold text-emerald-400 text-center">✓ Planta completa</div>` : ''}
                        </div>` : '';
                const capturasHTML = capturas.length > 0 ? `
                    <div class="glass-panel p-2.5 rounded-xl space-y-2">
                        <div class="flex justify-between items-center border-b border-slate-800 pb-1">
                            <h4 class="text-xs font-bold text-indigo-400 uppercase">Capturas Anotadas (${capturas.length})</h4>
                        </div>
                        <div class="grid grid-cols-2 gap-1.5">
                            ${capturas.map((cap, idx) => `
                                <div class="relative group cursor-pointer border border-slate-700 rounded-lg shadow overflow-hidden bg-slate-950" onclick="openPhotoRef('cap', ${idx})">
                                    <img src="${cap.b64}" loading="lazy" decoding="async" class="w-full h-16 object-cover">
                                    <div class="absolute bottom-0 left-0 right-0 bg-slate-950/85 text-[9px] text-slate-300 p-0.5 truncate text-center">${escapeHtml(cap.name)}</div>
                                    <button onclick="event.stopPropagation(); deleteCapture(${idx})" class="absolute top-1 right-1 bg-red-600/90 text-white rounded px-1 py-0.5 text-[10px] font-bold shadow" title="Eliminar captura">✕</button>
                                </div>
                            `).join('')}
                        </div>
                    </div>` : '';

                container.innerHTML = `
                    <div class="glass-panel p-2.5 rounded-xl space-y-2.5">
                        <h3 class="font-bold text-sm text-slate-200 border-b border-slate-700 pb-1.5">Resumen de ${escapeHtml(floor.nombre)}</h3>
                        <div class="grid grid-cols-2 gap-1.5 text-center">
                            <div class="bg-slate-950 p-2 rounded-lg border border-slate-800">
                                <div class="text-xs text-slate-400">Espacios</div>
                                <div class="text-base font-bold text-white">${floor.espacios.length}</div>
                            </div>
                            <div class="bg-slate-950 p-2 rounded-lg border border-slate-800">
                                <div class="text-xs text-slate-400">Superficie</div>
                                <div class="text-base font-bold text-emerald-400">${floor.espacios.reduce((a,e)=>a+(e.area||0),0).toFixed(0)} m²</div>
                            </div>
                        </div>
                        ${progresoHTML}
                        <div class="text-xs text-brand-400 font-medium text-center bg-brand-900/30 p-2 rounded-lg border border-brand-500/20">👆 Toca un espacio para abrirlo · mantén pulsado para marcarlo como recogido · pellizca para zoom.</div>
                    </div>
                    ${capturasHTML}`;
                prevRenderedFloorId = currentFloorId;
                prevRenderedSpaceIndex = -1;
                prevRenderedEquipCat = null;
                if (isSameSpace) container.scrollTop = prevSidebarScroll;
                else container.scrollTop = 0;
                return;
            }

            const esp = floor.espacios[selectedSpaceIndex];
            const aforoCte = calcAforoCTE(esp.uso, esp.area);

            const catOptions = Object.keys(CAT_EQUIP).map(c => `<option value="${c}" ${c===activeEquipFilter?'selected':''}>${c}</option>`).join('');
            const equipItems = [...(CAT_EQUIP[activeEquipFilter] || [])];
            
            if (equipSortSnapshot.floorId !== currentFloorId || equipSortSnapshot.spaceIndex !== selectedSpaceIndex) {
                const initialActive = new Set();
                Object.entries(esp.equipamiento || {}).forEach(([k, v]) => {
                    if ((v || 0) > 0) initialActive.add(k.toUpperCase());
                });
                equipSortSnapshot = {
                    floorId: currentFloorId,
                    spaceIndex: selectedSpaceIndex,
                    activeKeys: initialActive
                };
            }

            equipItems.sort((a, b) => {
                const qa = equipSortSnapshot.activeKeys.has(makeEquipKey(activeEquipFilter, a)) ? 1 : 0;
                const qb = equipSortSnapshot.activeKeys.has(makeEquipKey(activeEquipFilter, b)) ? 1 : 0;
                if (qa > 0 && qb === 0) return -1;
                if (qa === 0 && qb > 0) return 1;
                return a.localeCompare(b);
            });

            const equipHTML = equipItems.map(item => {
                const k = makeEquipKey(activeEquipFilter, item), q = esp.equipamiento[k] || 0, act = q > 0;
                return `
                    <div class="p-1.5 rounded-lg border flex items-center justify-between ${act ? 'bg-brand-900/40 border-brand-500/50' : 'bg-slate-950 border-slate-800'}">
                        <span class="text-xs font-semibold flex-1 truncate pr-1.5 ${act?'text-white':'text-slate-300'}">${item}</span>
                        <div class="flex items-center gap-1 shrink-0">
                            ${act ? `
                                <button onclick="updateEq('${k}', -1)" class="w-7 h-7 rounded bg-slate-800 font-bold text-white text-sm shadow">-</button>
                                <input type="text" readonly value="${q}" onclick="openVK(this, 'numeric', '${item}')" oninput="setEqLive('${k}', this.value)" onchange="setEqFinal('${k}', this.value)" class="w-9 text-center bg-slate-900 border border-brand-500 rounded font-bold text-brand-400 h-7 text-sm transition-all">
                                <button onclick="updateEq('${k}', 1)" class="w-7 h-7 rounded bg-brand-600 font-bold text-white text-sm shadow">+</button>
                            ` : `<button onclick="updateEq('${k}', 1)" class="px-2 py-1 rounded bg-slate-800 text-slate-200 text-xs font-bold border border-slate-700">+ Añadir</button>`}
                        </div>
                    </div>`;
            }).join('');

            const matchingExternal = externalPhotosFor(esp);
            const allPhotos = [...(esp.fotos || []), ...matchingExternal];

            const fotosHTML = allPhotos.map((fotoObj, idx) => {
                const isExt = fotoObj.isExternal;
                const srcImg = isExt ? fotoObj.url : fotoObj.b64;
                return `
                <div class="relative group cursor-pointer border border-slate-700 rounded-lg shadow overflow-hidden bg-slate-900" onclick="openPhotoRef('esp', ${idx})">
                    <img src="${srcImg}" loading="lazy" decoding="async" class="w-full h-16 object-cover">
                    <div class="absolute bottom-0 left-0 right-0 bg-slate-950/80 backdrop-blur-sm text-[9px] text-slate-300 p-0.5 truncate text-center">${escapeHtml(fotoObj.name)}</div>
                    ${!isExt 
                        ? `<button onclick="event.stopPropagation(); deletePhoto(${idx})" class="absolute top-1 right-1 bg-red-600/90 text-white rounded px-1 py-0.5 text-[10px] font-bold shadow">✕</button>` 
                        : `<div class="absolute top-1 right-1 bg-brand-600/90 text-white rounded px-1 text-[9px] font-bold shadow">📁</div>`}
                </div>
            `}).join('');

            const canUndo = historyStack.length > 0;
            const undoBtnHTML = `<button onclick="undo()" class="px-2 py-0.5 rounded text-xs font-bold transition-all border shadow-sm ${canUndo ? 'bg-slate-800 text-brand-400 border-brand-500/50 hover:bg-slate-700' : 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'}">↩</button>`;

            container.innerHTML = `
                <div class="bg-slate-800 p-1.5 rounded-lg sticky top-0 z-10 shadow-lg border border-slate-700 space-y-1.5">
                    <div class="flex justify-between items-center">
                        <span class="text-sm font-bold text-brand-400 font-mono truncate pr-1">${escapeHtml(esp.codigo)}</span>
                        <button onclick="deselectSpace()" class="text-xs text-white bg-slate-700 hover:bg-slate-600 px-2.5 py-1 rounded font-bold shrink-0">Volver</button>
                    </div>
                    <div class="grid grid-cols-2 gap-1.5">
                        <button onclick="toggleRecogido()" class="w-full text-[11px] font-bold px-2 py-2 rounded-lg border transition-colors ${esp.recogido ? 'bg-emerald-600/90 text-white border-emerald-400/60' : 'bg-slate-900 text-slate-300 border-slate-600'}">${esp.recogido ? '✓ Recogido' : 'Marcar recogido'}</button>
                        <button onclick="openVoiceDictationModal()" class="w-full text-[11px] font-bold px-2 py-2 rounded-lg border bg-sky-700/90 hover:bg-sky-600 text-white border-sky-400/50 shadow flex items-center justify-center gap-1">🎙️ Dictar Voz</button>
                    </div>
                </div>

                <div class="glass-panel p-2.5 rounded-xl space-y-2.5">
                    <div>
                        <label class="text-[11px] font-bold text-slate-400 uppercase block">Uso</label>
                        <select onchange="updateF('uso', this.value)" class="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-100 outline-none mt-0.5">
                            ${LISTA_USOS.map(u => `<option value="${u}" ${esp.uso===u?'selected':''}>${u}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="text-[11px] font-bold text-slate-400 uppercase block">Nombre</label>
                        <input type="text" readonly value="${escapeHtml(esp.nombre)}" onclick="openVK(this, 'text', 'Nombre')" oninput="updateFLive('nombre', this.value)" onchange="updateFFinal('nombre', this.value)" class="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm text-white outline-none mt-0.5 transition-all">
                    </div>
                    <div class="grid grid-cols-2 gap-1.5 text-center">
                        <div class="bg-slate-900 border border-slate-700 p-1.5 rounded-lg">
                            <div class="text-[10px] font-bold text-slate-400 uppercase">Área</div>
                            <div class="text-sm font-bold text-emerald-400 mt-0.5">${esp.area.toFixed(2)} m²</div>
                        </div>
                        <div class="bg-slate-900 border border-slate-700 p-1.5 rounded-lg">
                            <div class="text-[10px] font-bold text-slate-400 uppercase">Aforo CTE</div>
                            <div class="text-sm font-bold text-sky-400 mt-0.5">${aforoCte} pers.</div>
                        </div>
                    </div>
                    <div>
                        <label class="text-[11px] font-bold text-slate-400 uppercase block">Aforo Real</label>
                        <input type="text" readonly value="${esp.ocuReal||0}" onclick="openVK(this, 'numeric', 'Aforo Real')" oninput="updateFLive('ocuReal', this.value)" onchange="updateFFinal('ocuReal', this.value)" class="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm text-brand-400 font-bold outline-none mt-0.5 transition-all">
                    </div>
                </div>

                <div class="glass-panel p-2.5 rounded-xl space-y-2">
                    <h4 class="text-[11px] font-bold text-slate-300 uppercase border-b border-slate-800 pb-1">Códigos</h4>
                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <label class="text-[10px] font-bold text-slate-400 uppercase block">Cód REAL</label>
                            <input type="text" readonly value="${escapeHtml(esp.codReal)}" onclick="openVK(this, 'text', 'Cód REAL')" oninput="updateFLive('codReal', this.value)" onchange="updateFFinal('codReal', this.value)" class="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[13px] font-medium text-white outline-none transition-all mt-0.5">
                        </div>
                        <div>
                            <label class="text-[10px] font-bold text-slate-400 uppercase block">Cód IT</label>
                            <input type="text" readonly value="${escapeHtml(esp.codIt)}" onclick="openVK(this, 'text', 'Cód IT')" oninput="updateFLive('codIt', this.value)" onchange="updateFFinal('codIt', this.value)" class="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[13px] font-medium text-white outline-none transition-all mt-0.5">
                        </div>
                        <div>
                            <label class="text-[10px] font-bold text-slate-400 uppercase block">SIGMA</label>
                            <input type="text" readonly value="${escapeHtml(esp.sigma)}" onclick="openVK(this, 'text', 'SIGMA')" oninput="updateFLive('sigma', this.value)" onchange="updateFFinal('sigma', this.value)" class="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[13px] font-medium text-white outline-none transition-all mt-0.5">
                        </div>
                        <div>
                            <label class="text-[10px] font-bold text-slate-400 uppercase block">BULLET</label>
                            <input type="text" readonly value="${escapeHtml(esp.bul)}" onclick="openVK(this, 'text', 'BULLET')" oninput="updateFLive('bul', this.value)" onchange="updateFFinal('bul', this.value)" class="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[13px] font-medium text-white outline-none transition-all mt-0.5">
                        </div>
                    </div>
                </div>

                <div class="glass-panel p-2.5 rounded-xl space-y-2">
                    <div class="flex justify-between items-center">
                        <h4 class="text-[11px] font-bold text-slate-300 uppercase">Fotografías</h4>
                        <button onclick="document.getElementById('cameraInput').click()" class="bg-brand-600 text-white text-[11px] font-bold px-2.5 py-1 rounded shadow">📸 Foto</button>
                    </div>
                    <div class="grid grid-cols-2 gap-1.5">
                        ${fotosHTML || '<div class="col-span-2 text-center text-xs text-slate-500 py-2.5 border border-dashed border-slate-700 rounded">Sin fotos</div>'}
                    </div>
                </div>

                <div class="glass-panel p-2.5 rounded-xl space-y-2">
                    <div class="flex justify-between items-center border-b border-slate-800 pb-1.5 gap-1">
                        <h4 class="text-[11px] font-bold text-slate-300 uppercase shrink-0">Inventario</h4>
                        ${undoBtnHTML}
                        <select onchange="activeEquipFilter=this.value; renderSidebar();" class="bg-slate-900 border border-brand-500 text-brand-400 text-[11px] font-bold rounded px-1.5 py-1 outline-none max-w-[125px] truncate">
                            ${catOptions}
                        </select>
                    </div>
                    <div id="equipListScroll" class="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
                        ${equipHTML}
                    </div>
                </div>
            `;
            prevRenderedFloorId = currentFloorId;
            prevRenderedSpaceIndex = selectedSpaceIndex;
            prevRenderedEquipCat = activeEquipFilter;
            if (isSameSpace) {
                container.scrollTop = prevSidebarScroll;
                const newEquipEl = document.getElementById('equipListScroll');
                if (newEquipEl && isSameEquipCat) {
                    newEquipEl.scrollTop = prevEquipScroll;
                }
            } else {
                container.scrollTop = 0;
            }
        }

        function updateF(f, v) {
            if (!currentFloorId || selectedSpaceIndex === -1) return;
            if (activeVkInput) closeVK();
            saveState(true);
            floorsData[currentFloorId].espacios[selectedSpaceIndex][f] = v;
            scheduleAutosave();
            if (f === 'uso') redrawAll();
            renderSidebar();
        }
        function updateFLive(f, v) {
            if (!currentFloorId || selectedSpaceIndex === -1) return;
            floorsData[currentFloorId].espacios[selectedSpaceIndex][f] = (f === 'ocuReal') ? (parseInt(v, 10) || 0) : v;
        }
        function updateFFinal(f, v) {
            updateFLive(f, v);
            scheduleAutosave();
        }

        function updateEq(k, d) { 
            if (activeVkInput) closeVK();
            saveState(true);
            const e = floorsData[currentFloorId].espacios[selectedSpaceIndex];
            const n = (e.equipamiento[k] || 0) + d; 
            if(n > 0) e.equipamiento[k] = n; else delete e.equipamiento[k];
            scheduleAutosave();
            renderSidebar();
        }
        function setEqLive(k, v) {
            if (!currentFloorId || selectedSpaceIndex === -1) return;
            const e = floorsData[currentFloorId].espacios[selectedSpaceIndex];
            const n = parseInt(v, 10);
            if (!isNaN(n) && n >= 0) {
                e.equipamiento[k] = n;
            }
        }
        function setEqFinal(k, v) {
            if (!currentFloorId || selectedSpaceIndex === -1) return;
            const e = floorsData[currentFloorId].espacios[selectedSpaceIndex];
            const n = parseInt(v, 10) || 0;
            if (n > 0) e.equipamiento[k] = n; else delete e.equipamiento[k];
            scheduleAutosave();
        }

        function deselectSpace() { selectedSpaceIndex = -1; closeVK(); renderSidebar(); redrawAll(); }

        async function compressImageFile(file, maxSide = 1600, quality = 0.78) {
            try {
                const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
                const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
                const c = document.createElement('canvas');
                c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
                c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
                if (bmp.close) bmp.close();
                return c.toDataURL('image/jpeg', quality);
            } catch (err) {
                return new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file); });
            }
        }

        async function handlePhotoUpload(e) {
            if(selectedSpaceIndex === -1 || !currentFloorId) return;
            const file = e.target.files[0];
            e.target.value = '';
            if(!file) return;
            const floorId = currentFloorId, spaceIdx = selectedSpaceIndex;
            const dataUrl = await compressImageFile(file);
            const floor = floorsData[floorId];
            if (!floor || !floor.espacios[spaceIdx]) return;
            const esp = floor.espacios[spaceIdx];
            if(!esp.fotos) esp.fotos = [];

            const matchingExternal = externalPhotosFor(esp);
            const allPhotos = [...esp.fotos, ...matchingExternal];
            let maxNum = 0;
            allPhotos.forEach(p => {
                const match = p.name.match(/_(\d+)\.\w+$/);
                if(match) { const num = parseInt(match[1], 10); if(num > maxNum) maxNum = num; }
            });
            const bldgName = floor.nombre.replace(/\s+/g, '_');
            const photoNum = (maxNum + 1).toString().padStart(2, '0');
            const autoName = `${bldgName}_${esp.codigo}_${photoNum}.jpg`;

            esp.fotos.push({ pid: uid(), b64: dataUrl, name: autoName, isExternal: false });
            scheduleAutosave();
            if (currentFloorId === floorId && selectedSpaceIndex === spaceIdx) renderSidebar();
        }

        let photoModalList = [];
        let photoModalIndex = -1;
        let photoSwipeStartX = 0, photoSwipeStartY = 0;

        function initPhotoModalGestures() {
            const modal = document.getElementById('photoModal');
            if (!modal || modal._gesturesBound) return;
            modal._gesturesBound = true;
            modal.addEventListener('touchstart', (e) => {
                if (e.touches.length === 1) {
                    photoSwipeStartX = e.touches[0].clientX;
                    photoSwipeStartY = e.touches[0].clientY;
                }
            }, { passive: true });
            modal.addEventListener('touchend', (e) => {
                if (photoModalList.length <= 1 || e.changedTouches.length !== 1) return;
                const dx = e.changedTouches[0].clientX - photoSwipeStartX;
                const dy = e.changedTouches[0].clientY - photoSwipeStartY;
                if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                    if (dx < 0) nextPhoto();
                    else prevPhoto();
                }
            }, { passive: true });

            window.addEventListener('keydown', (e) => {
                const m = document.getElementById('photoModal');
                if (!m || m.classList.contains('hidden')) return;
                if (e.key === 'ArrowRight') { e.preventDefault(); nextPhoto(); }
                else if (e.key === 'ArrowLeft') { e.preventDefault(); prevPhoto(); }
                else if (e.key === 'Escape') { e.preventDefault(); closePhoto(); }
            });
        }

        function renderPhotoModalCurrent() {
            if (photoModalIndex < 0 || photoModalIndex >= photoModalList.length) return;
            const item = photoModalList[photoModalIndex];
            document.getElementById('modalImg').src = item.src;
            document.getElementById('photoModalName').textContent = item.name;
            const btnDownload = document.getElementById('btnDownloadPhoto');
            btnDownload.href = item.src;
            btnDownload.download = item.name;

            const hasMultiple = photoModalList.length > 1;
            const counterEl = document.getElementById('photoModalCounter');
            if (counterEl) {
                counterEl.textContent = `${photoModalIndex + 1} / ${photoModalList.length}`;
                counterEl.classList.toggle('hidden', !hasMultiple);
            }
            ['btnPrevPhoto', 'btnNextPhoto', 'photoModalMobileNav'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.classList.toggle('!hidden', !hasMultiple);
            });
            document.getElementById('photoModal').classList.remove('hidden');
            initPhotoModalGestures();
        }

        function nextPhoto() {
            if (photoModalList.length <= 1) return;
            photoModalIndex = (photoModalIndex + 1) % photoModalList.length;
            renderPhotoModalCurrent();
        }

        function prevPhoto() {
            if (photoModalList.length <= 1) return;
            photoModalIndex = (photoModalIndex - 1 + photoModalList.length) % photoModalList.length;
            renderPhotoModalCurrent();
        }

        function openPhotoRef(kind, idx) {
            const floor = floorsData[currentFloorId];
            if (!floor) return;
            if (kind === 'cap') {
                const caps = floor.capturas || [];
                if (!caps[idx]) return;
                photoModalList = caps.map(c => ({ src: c.b64, name: c.name }));
            } else {
                const esp = floor.espacios[selectedSpaceIndex]; if (!esp) return;
                const ext = externalPhotosFor(esp);
                const all = [...(esp.fotos || []), ...ext];
                if (!all[idx]) return;
                photoModalList = all.map(p => ({ src: p.isExternal ? p.url : p.b64, name: p.name }));
            }
            photoModalIndex = idx;
            renderPhotoModalCurrent();
        }

        function deletePhoto(idx) { 
            floorsData[currentFloorId].espacios[selectedSpaceIndex].fotos.splice(idx, 1); 
            scheduleAutosave();
            renderSidebar(); 
        }
        
        function openPhoto(src, name) {
            photoModalList = [{ src, name }];
            photoModalIndex = 0;
            renderPhotoModalCurrent();
        }
        
        function closePhoto() {
            document.getElementById('photoModal').classList.add('hidden');
            document.getElementById('modalImg').src = '';
            photoModalList = [];
            photoModalIndex = -1;
        }

        async function downloadAllNewPhotos() {
            if (typeof JSZip === 'undefined') {
                alert("Error: La librería JSZip no se ha cargado.");
                return;
            }
            let hasFiles = false;
            const zip = new JSZip();
            
            Object.values(floorsData).forEach(floor => {
                floor.espacios.forEach(esp => {
                    if (esp.fotos && esp.fotos.length > 0) {
                        esp.fotos.forEach(fotoObj => {
                            if (!fotoObj.isExternal) {
                                hasFiles = true;
                                const base64Data = fotoObj.b64.split(',')[1]; 
                                zip.file(fotoObj.name, base64Data, {base64: true});
                            }
                        });
                    }
                });
                if (floor.capturas && floor.capturas.length > 0) {
                    floor.capturas.forEach(cap => {
                        hasFiles = true;
                        const base64Data = cap.b64.split(',')[1];
                        zip.file(`Capturas_Planos/${cap.name}`, base64Data, {base64: true});
                    });
                }
            });

            if (!hasFiles) {
                alert("No hay fotografías ni capturas nuevas registradas en esta sesión.");
                return;
            }

            try {
                const content = await zip.generateAsync({type:"blob"});
                const a = document.createElement("a");
                a.href = URL.createObjectURL(content);
                const fecha = new Date().toISOString().split('T')[0];
                a.download = `Fotos_y_Capturas_${fecha}.zip`;
                a.click();
            } catch (error) {
                alert("Error generando el ZIP: " + error.message);
            }
        }

        function exportUpdatedCSV() {
            if (!currentFloorId) return;
            const floor = floorsData[currentFloorId];
            const { filename, content } = buildFloorCSVData(floor);

            const blob = new Blob([encodeCSVWindows1252(content)], { type: 'text/csv;charset=windows-1252;' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
        }

        // =========================================================================
        // MÓDULO DE EXPORTACIÓN A EXCEL (.XLSX) CON FORMATO DE PRESENTACIÓN (v15.2)
        // =========================================================================
        let xlSelectedTableType = 'Espacios';
        let xlSelectedScopeMode = 'all_floor';
        let xlCustomSelectedSpaceIndices = new Set();

        const ALL_INVENTORY_GROUPS = [
            'Accesos', 'Clima', 'Electricidad', 'Fontanería', 'Iluminación',
            'Incendios', 'Laboratorios', 'Mobiliario', 'Seguridad', 'Sistemas IT'
        ];

        function getEquipThemeGroup(catName) {
            const c = String(catName || '').trim();
            if (c.startsWith('IT -') || c.toUpperCase() === 'SISTEMAS IT') return 'Sistemas IT';
            return c || 'Otros';
        }

        const EQUIP_CANONICAL_INFO = (() => {
            const map = {};
            Object.keys(CAT_EQUIP).forEach(cat => {
                const theme = getEquipThemeGroup(cat);
                CAT_EQUIP[cat].forEach(item => {
                    const compKey = makeEquipKey(cat, item);
                    map[compKey] = { label: item, category: cat, theme: theme };
                    const flatKey = item.toUpperCase();
                    if (!map[flatKey]) {
                        map[flatKey] = { label: item, category: cat, theme: theme };
                    }
                });
            });
            return map;
        })();

        function naturalCodeCompare(a, b) {
            return String(a || '').localeCompare(String(b || ''), 'es', { numeric: true, sensitivity: 'base' });
        }

        function isSpaceModifiedInSession(esp) {
            if (esp.recogido) return true;
            const init = esp._initial || {};
            if (esp.uso !== init.uso) return true;
            if ((esp.nombre || '') !== (init.nombre || '')) return true;
            if ((esp.ocuReal || 0) !== (init.ocuReal || 0)) return true;
            if ((esp.codReal || '') !== (init.codReal || '')) return true;
            if ((esp.codIt || '') !== (init.codIt || '')) return true;
            if ((esp.sigma || '') !== (init.sigma || '')) return true;
            if ((esp.bul || '') !== (init.bul || '')) return true;
            const initEq = init.equipamiento || {};
            const currEq = esp.equipamiento || {};
            const keys = new Set([...Object.keys(initEq), ...Object.keys(currEq)]);
            for (const k of keys) {
                if ((initEq[k] || 0) !== (currEq[k] || 0)) return true;
            }
            return false;
        }

        function openExcelExportModal() {
            const floorIds = Object.keys(floorsData);
            if (floorIds.length === 0 || !currentFloorId) {
                alert('Carga primero al menos un archivo CSV de planta para generar tablas Excel.');
                return;
            }
            const floor = floorsData[currentFloorId];
            document.getElementById('lblXlCurrentFloorName').textContent = floor.nombre;
            document.getElementById('lblXlAllFloorsCount').textContent = `${floorIds.length} ${floorIds.length === 1 ? 'planta cargada' : 'plantas cargadas'}`;

            const savedProj = localStorage.getItem('arch_excel_project') || '';
            if (savedProj) document.getElementById('xlProjectTitleInput').value = savedProj;

            // Inicializar selección personalizada con todos los espacios de la planta activa
            xlCustomSelectedSpaceIndices = new Set(floor.espacios.map((_, idx) => idx));

            // Rellenar filtro de usos del selector personalizado
            const useFilter = document.getElementById('xlSpaceUseFilter');
            const uniqueUses = Array.from(new Set(floor.espacios.map(e => e.uso))).sort((a, b) => a.localeCompare(b, 'es'));
            useFilter.innerHTML = '<option value="">Todos los usos</option>' + uniqueUses.map(u => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`).join('');

            const btnActivePin = document.getElementById('btnXlPresetActiveSpace');
            if (selectedSpaceIndex !== -1 && floor.espacios[selectedSpaceIndex]) {
                btnActivePin.classList.remove('hidden');
                btnActivePin.textContent = `📍 Solo espacio activo (${floor.espacios[selectedSpaceIndex].codigo})`;
            } else {
                btnActivePin.classList.add('hidden');
            }

            document.getElementById('xlSpaceSearchInput').value = '';
            selectExcelTableType(xlSelectedTableType);
            setExcelScopeMode(xlSelectedScopeMode);
            renderExcelSpaceChecklist();
            updateExcelSelectionBadge();
            document.getElementById('excelExportModal').classList.remove('hidden');
        }

        function closeExcelExportModal() {
            document.getElementById('excelExportModal').classList.add('hidden');
        }

        function selectExcelTableType(type) {
            xlSelectedTableType = type;
            document.querySelectorAll('#excelTableTypeGrid .excel-type-btn').forEach(btn => {
                const isSel = btn.getAttribute('data-table-type') === type;
                btn.className = isSel
                    ? 'excel-type-btn p-2 rounded-xl border text-left transition-all bg-teal-950/80 border-teal-500 text-white shadow-sm'
                    : 'excel-type-btn p-2 rounded-xl border text-left transition-all bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500';
            });
            const invBox = document.getElementById('excelInventoryGroupsBox');
            if (type === 'Inventario') invBox.classList.remove('hidden');
            else invBox.classList.add('hidden');
        }

        function toggleAllExcelInvGroups(checked) {
            document.querySelectorAll('.xl-inv-grp').forEach(cb => { cb.checked = checked; });
        }

        function syncExcelInvAllCheckbox() {
            const all = Array.from(document.querySelectorAll('.xl-inv-grp'));
            document.getElementById('xlChkAllGroups').checked = all.every(cb => cb.checked);
        }

        function setExcelScopeMode(mode) {
            xlSelectedScopeMode = mode;
            const activeCls = 'px-2.5 py-2 rounded-xl border text-left transition-all bg-brand-950/80 border-brand-500 text-white';
            const normalCls = 'px-2.5 py-2 rounded-xl border text-left transition-all bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500';

            document.getElementById('btnXlScopeAllFloor').className = mode === 'all_floor' ? activeCls : normalCls;
            document.getElementById('btnXlScopeCustom').className = mode === 'custom_spaces' ? activeCls : normalCls;
            document.getElementById('btnXlScopeAllFloors').className = mode === 'all_floors' ? activeCls : normalCls;

            const customBox = document.getElementById('excelCustomSpacesBox');
            const multiBox = document.getElementById('excelMultiFloorModeBox');

            if (mode === 'custom_spaces') customBox.classList.remove('hidden');
            else customBox.classList.add('hidden');

            if (mode === 'all_floors' && Object.keys(floorsData).length > 1) multiBox.classList.remove('hidden');
            else multiBox.classList.add('hidden');

            updateExcelSelectionBadge();
        }

        function xlSelectSpacesPreset(preset) {
            if (!currentFloorId) return;
            const spaces = floorsData[currentFloorId].espacios;
            if (preset === 'all') {
                xlCustomSelectedSpaceIndices = new Set(spaces.map((_, i) => i));
            } else if (preset === 'none') {
                xlCustomSelectedSpaceIndices.clear();
            } else if (preset === 'active_pin') {
                xlCustomSelectedSpaceIndices.clear();
                if (selectedSpaceIndex !== -1) xlCustomSelectedSpaceIndices.add(selectedSpaceIndex);
            } else if (preset === 'modified') {
                xlCustomSelectedSpaceIndices.clear();
                spaces.forEach((esp, idx) => {
                    if (isSpaceModifiedInSession(esp)) xlCustomSelectedSpaceIndices.add(idx);
                });
            }
            renderExcelSpaceChecklist();
            updateExcelSelectionBadge();
        }

        function toggleExcelSpaceItem(idx, checked) {
            if (checked) xlCustomSelectedSpaceIndices.add(idx);
            else xlCustomSelectedSpaceIndices.delete(idx);
            updateExcelSelectionBadge();
        }

        function renderExcelSpaceChecklist() {
            if (!currentFloorId) return;
            const spaces = floorsData[currentFloorId].espacios;
            const query = (document.getElementById('xlSpaceSearchInput').value || '').trim().toLowerCase();
            const useFilter = document.getElementById('xlSpaceUseFilter').value;
            const container = document.getElementById('xlSpaceChecklistContainer');

            const indexed = spaces.map((esp, idx) => ({ esp, idx }))
                .sort((a, b) => naturalCodeCompare(a.esp.codigo, b.esp.codigo));

            const filtered = indexed.filter(({ esp }) => {
                if (useFilter && esp.uso !== useFilter) return false;
                if (!query) return true;
                return (esp.codigo || '').toLowerCase().includes(query) ||
                       (esp.nombre || '').toLowerCase().includes(query) ||
                       (esp.uso || '').toLowerCase().includes(query);
            });

            if (filtered.length === 0) {
                container.innerHTML = '<div class="p-3 text-center text-xs text-slate-500">Ningún espacio coincide con el filtro.</div>';
                return;
            }

            container.innerHTML = filtered.map(({ esp, idx }) => {
                const checked = xlCustomSelectedSpaceIndices.has(idx) ? 'checked' : '';
                const isPinned = idx === selectedSpaceIndex;
                return `
                    <label class="flex items-center justify-between gap-2 px-2.5 py-1.5 hover:bg-slate-800/70 cursor-pointer text-xs">
                        <div class="flex items-center gap-2 min-w-0">
                            <input type="checkbox" ${checked} onchange="toggleExcelSpaceItem(${idx}, this.checked)" class="accent-teal-500 w-3.5 h-3.5 rounded shrink-0">
                            <span class="font-mono font-bold text-brand-400 shrink-0">${escapeHtml(esp.codigo)}</span>
                            <span class="text-slate-200 truncate">${escapeHtml(esp.nombre || esp.uso)}</span>
                            ${isPinned ? '<span class="text-[9px] bg-brand-500/20 text-brand-300 px-1.5 py-0.2 rounded border border-brand-500/30 shrink-0">Activo</span>' : ''}
                        </div>
                        <div class="flex items-center gap-2 shrink-0 text-[10px] text-slate-400">
                            <span class="hidden sm:inline">${escapeHtml(esp.uso)}</span>
                            <span class="font-mono text-emerald-400">${(esp.area || 0).toFixed(1)} m²</span>
                        </div>
                    </label>`;
            }).join('');
        }

        function updateExcelSelectionBadge() {
            const badge = document.getElementById('excelSelectionSummaryBadge');
            if (!badge || !currentFloorId) return;
            const floor = floorsData[currentFloorId];
            if (xlSelectedScopeMode === 'all_floor') {
                badge.textContent = `${floor.espacios.length} espacios (${floor.nombre})`;
            } else if (xlSelectedScopeMode === 'custom_spaces') {
                badge.textContent = `${xlCustomSelectedSpaceIndices.size} de ${floor.espacios.length} espacios`;
            } else {
                const allFloors = Object.values(floorsData);
                const total = allFloors.reduce((acc, f) => acc + f.espacios.length, 0);
                badge.textContent = `${total} espacios (${allFloors.length} plantas)`;
            }
        }

        function getExcelPalette(themeKey) {
            if (themeKey === 'emerald_arch') {
                return {
                    bannerBg: 'FF064E3B',
                    subBannerBg: 'FF065F46',
                    headerBg: 'FF047857',
                    subHeaderBg: 'FFD1FAE5',
                    subHeaderText: 'FF064E3B',
                    zebraBg: 'FFF0FDF4',
                    totalBg: 'FFD1FAE5',
                    totalText: 'FF064E3B',
                    borderThin: 'FFD1D5DB',
                    borderStrong: 'FF064E3B',
                    accentText: 'FF047857'
                };
            }
            if (themeKey === 'graphite_minimal') {
                return {
                    bannerBg: 'FF18181B',
                    subBannerBg: 'FF27272A',
                    headerBg: 'FF3F3F46',
                    subHeaderBg: 'FFE4E4E7',
                    subHeaderText: 'FF18181B',
                    zebraBg: 'FFFAFAFA',
                    totalBg: 'FFE4E4E7',
                    totalText: 'FF18181B',
                    borderThin: 'FFD4D4D8',
                    borderStrong: 'FF18181B',
                    accentText: 'FF27272A'
                };
            }
            // slate_navy (Default)
            return {
                bannerBg: 'FF0F172A',
                subBannerBg: 'FF1E293B',
                headerBg: 'FF1E3A5F',
                subHeaderBg: 'FFE0F2FE',
                subHeaderText: 'FF0C4A6E',
                zebraBg: 'FFF8FAFC',
                totalBg: 'FFE0F2FE',
                totalText: 'FF0F172A',
                borderThin: 'FFCBD5E1',
                borderStrong: 'FF0F172A',
                accentText: 'FF0369A1'
            };
        }

        function colNumberToLetter(colNum) {
            let letter = '';
            while (colNum > 0) {
                const mod = (colNum - 1) % 26;
                letter = String.fromCharCode(65 + mod) + letter;
                colNum = Math.floor((colNum - mod) / 26);
            }
            return letter;
        }

        function sanitizeSheetName(rawName, usedNames) {
            let base = String(rawName || 'Hoja')
                .replace(/[\\/\?\*\[\]\:]/g, '_')
                .trim()
                .slice(0, 28) || 'Hoja';
            let candidate = base;
            let counter = 2;
            while (usedNames.has(candidate.toLowerCase())) {
                candidate = `${base.slice(0, 25)}_${counter}`;
                counter++;
            }
            usedNames.add(candidate.toLowerCase());
            return candidate;
        }

        function buildFormattedWorksheet(workbook, sheetName, tableType, records, contextLabel, includePlantCol, palette, invSelectedGroups) {
            const ws = workbook.addWorksheet(sheetName, {
                views: [{ showGridLines: true }],
                pageSetup: {
                    orientation: 'landscape',
                    paperSize: 9, // A4
                    fitToPage: true,
                    fitToWidth: 1,
                    fitToHeight: 0,
                    margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.25, footer: 0.25 }
                }
            });

            const tableTitles = {
                Espacios: 'CUADRO DE SUPERFICIES Y AFORO',
                Usos: 'RESUMEN DE SUPERFICIES Y AFOROS POR USO',
                General: 'CUADRO GENERAL DE ESPACIOS E INVENTARIO',
                Codigos: 'LISTADO CRUZADO DE CÓDIGOS DE IDENTIFICACIÓN',
                Inventario: 'INVENTARIO DETALLADO DE EQUIPAMIENTO'
            };

            const projectTitle = (document.getElementById('xlProjectTitleInput').value || '').trim();
            const fechaStr = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
            const mainTitle = projectTitle
                ? `${projectTitle.toUpperCase()} — ${tableTitles[tableType]}`
                : tableTitles[tableType];
            const subTitle = `Ámbito: ${contextLabel}   |   Recintos incluidos: ${records.length}   |   Fecha: ${fechaStr}`;

            const applyCellBorder = (cell, topStyle = 'thin', bottomStyle = 'thin', leftStyle = 'thin', rightStyle = 'thin', colorArgb = palette.borderThin) => {
                cell.border = {
                    top: topStyle ? { style: topStyle, color: { argb: colorArgb } } : undefined,
                    bottom: bottomStyle ? { style: bottomStyle, color: { argb: colorArgb } } : undefined,
                    left: leftStyle ? { style: leftStyle, color: { argb: colorArgb } } : undefined,
                    right: rightStyle ? { style: rightStyle, color: { argb: colorArgb } } : undefined
                };
            };

            const setupBanner = (numCols, freezeHeader = true) => {
                const lastColLetter = colNumberToLetter(numCols);
                ws.mergeCells(`A1:${lastColLetter}1`);
                const c1 = ws.getCell('A1');
                c1.value = mainTitle;
                c1.font = { name: 'Calibri', size: 13, bold: true, color: { argb: 'FFFFFFFF' } };
                c1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.bannerBg } };
                c1.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
                ws.getRow(1).height = 28;

                ws.mergeCells(`A2:${lastColLetter}2`);
                const c2 = ws.getCell('A2');
                c2.value = subTitle;
                c2.font = { name: 'Calibri', size: 9.5, italic: true, color: { argb: 'FFE2E8F0' } };
                c2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.subBannerBg } };
                c2.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
                ws.getRow(2).height = 20;

                ws.getRow(3).height = 8;
                if (freezeHeader) {
                    ws.views = [{ state: 'frozen', ySplit: 4, showGridLines: true }];
                }
            };

            const styleHeaderRow = (rowIdx, headers) => {
                const row = ws.getRow(rowIdx);
                row.height = 24;
                headers.forEach((h, i) => {
                    const cell = row.getCell(i + 1);
                    cell.value = h;
                    cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FFFFFFFF' } };
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.headerBg } };
                    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
                    applyCellBorder(cell, 'medium', 'medium', 'thin', 'thin', palette.borderStrong);
                });
            };

            // -----------------------------------------------------------------
            // 1. TABLA: ESPACIOS (Cuadro de Superficies y Aforo)
            // -----------------------------------------------------------------
            if (tableType === 'Espacios') {
                const sorted = [...records].sort((a, b) =>
                    includePlantCol && a.planta !== b.planta
                        ? naturalCodeCompare(a.planta, b.planta)
                        : naturalCodeCompare(a.esp.codigo, b.esp.codigo)
                );
                const headers = includePlantCol
                    ? ['Planta', 'Código', 'Nombre', 'Uso', 'Área (m²)', 'Aforo CTE', 'Aforo Real']
                    : ['Código', 'Nombre', 'Uso', 'Área (m²)', 'Aforo CTE', 'Aforo Real'];
                const numCols = headers.length;
                setupBanner(numCols, true);
                styleHeaderRow(4, headers);

                const colOffset = includePlantCol ? 1 : 0;
                const widths = includePlantCol ? [16, 13, 28, 22, 14, 13, 13] : [13, 30, 22, 14, 13, 13];
                const startRow = 5;

                sorted.forEach((rec, idx) => {
                    const rIdx = startRow + idx;
                    const row = ws.getRow(rIdx);
                    row.height = 20;
                    const esp = rec.esp;
                    const aforoCte = calcAforoCTE(esp.uso, esp.area);
                    const vals = includePlantCol
                        ? [rec.planta, esp.codigo, esp.nombre || '', esp.uso, Number((esp.area || 0).toFixed(2)), aforoCte, esp.ocuReal || 0]
                        : [esp.codigo, esp.nombre || '', esp.uso, Number((esp.area || 0).toFixed(2)), aforoCte, esp.ocuReal || 0];

                    const isZebra = idx % 2 === 1;
                    vals.forEach((v, cIdx) => {
                        const cell = row.getCell(cIdx + 1);
                        cell.value = v;
                        cell.font = {
                            name: 'Calibri',
                            size: 10,
                            bold: cIdx === colOffset,
                            color: { argb: cIdx === colOffset ? palette.accentText : 'FF1E293B' }
                        };
                        if (isZebra) {
                            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.zebraBg } };
                        }
                        if (cIdx === colOffset) {
                            cell.alignment = { vertical: 'middle', horizontal: 'center' };
                        } else if (cIdx >= colOffset + 3) {
                            cell.alignment = { vertical: 'middle', horizontal: 'right' };
                            cell.numFmt = cIdx === colOffset + 3 ? '#,##0.00' : '#,##0';
                        } else {
                            cell.alignment = { vertical: 'middle', horizontal: 'left' };
                        }
                        applyCellBorder(cell, 'thin', 'thin', 'thin', 'thin', palette.borderThin);
                    });

                    widths[colOffset + 1] = Math.max(widths[colOffset + 1], Math.min(45, (esp.nombre || '').length + 4));
                    widths[colOffset + 2] = Math.max(widths[colOffset + 2], Math.min(30, (esp.uso || '').length + 4));
                });

                const endRow = Math.max(startRow, startRow + sorted.length - 1);
                const totalRowIdx = startRow + sorted.length;
                const tRow = ws.getRow(totalRowIdx);
                tRow.height = 23;

                const areaColLetter = colNumberToLetter(colOffset + 4);
                const cteColLetter = colNumberToLetter(colOffset + 5);
                const realColLetter = colNumberToLetter(colOffset + 6);

                for (let c = 1; c <= numCols; c++) {
                    const cell = tRow.getCell(c);
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.totalBg } };
                    cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: palette.totalText } };
                    applyCellBorder(cell, 'medium', 'double', 'thin', 'thin', palette.borderStrong);
                }
                tRow.getCell(1).value = 'TOTAL';
                tRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' };

                const cArea = tRow.getCell(colOffset + 4);
                cArea.value = sorted.length > 0 ? { formula: `SUM(${areaColLetter}${startRow}:${areaColLetter}${endRow})` } : 0;
                cArea.numFmt = '#,##0.00';
                cArea.alignment = { vertical: 'middle', horizontal: 'right' };

                const cCte = tRow.getCell(colOffset + 5);
                cCte.value = sorted.length > 0 ? { formula: `SUM(${cteColLetter}${startRow}:${cteColLetter}${endRow})` } : 0;
                cCte.numFmt = '#,##0';
                cCte.alignment = { vertical: 'middle', horizontal: 'right' };

                const cReal = tRow.getCell(colOffset + 6);
                cReal.value = sorted.length > 0 ? { formula: `SUM(${realColLetter}${startRow}:${realColLetter}${endRow})` } : 0;
                cReal.numFmt = '#,##0';
                cReal.alignment = { vertical: 'middle', horizontal: 'right' };

                widths.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
                return;
            }

            // -----------------------------------------------------------------
            // 2. TABLA: USOS (Resumen por Usos)
            // -----------------------------------------------------------------
            if (tableType === 'Usos') {
                const useMap = {};
                records.forEach(({ esp }) => {
                    const key = (esp.uso || 'Sin Uso').trim();
                    if (!useMap[key]) useMap[key] = { uso: key, count: 0, area: 0, cte: 0, real: 0 };
                    useMap[key].count += 1;
                    useMap[key].area += (esp.area || 0);
                    useMap[key].cte += calcAforoCTE(esp.uso, esp.area);
                    useMap[key].real += (esp.ocuReal || 0);
                });
                const sortedUses = Object.values(useMap).sort((a, b) => a.uso.localeCompare(b.uso, 'es'));

                const headers = ['Uso', 'Nº Espacios', 'Área Total (m²)', '% Superficie', 'Aforo CTE Total', 'Aforo Real Total'];
                setupBanner(headers.length, true);
                styleHeaderRow(4, headers);

                const widths = [28, 14, 18, 14, 16, 16];
                const startRow = 5;
                const totalRowIdx = startRow + sortedUses.length;

                sortedUses.forEach((u, idx) => {
                    const rIdx = startRow + idx;
                    const row = ws.getRow(rIdx);
                    row.height = 20;
                    const isZebra = idx % 2 === 1;

                    const rowVals = [
                        u.uso,
                        u.count,
                        Number(u.area.toFixed(2)),
                        sortedUses.length > 0 ? { formula: `C${rIdx}/$C$${totalRowIdx}` } : 0,
                        u.cte,
                        u.real
                    ];

                    rowVals.forEach((v, cIdx) => {
                        const cell = row.getCell(cIdx + 1);
                        cell.value = v;
                        cell.font = { name: 'Calibri', size: 10, bold: cIdx === 0, color: { argb: 'FF1E293B' } };
                        if (isZebra) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.zebraBg } };
                        if (cIdx === 0) {
                            cell.alignment = { vertical: 'middle', horizontal: 'left' };
                        } else {
                            cell.alignment = { vertical: 'middle', horizontal: 'right' };
                            if (cIdx === 2) cell.numFmt = '#,##0.00';
                            else if (cIdx === 3) cell.numFmt = '0.0%';
                            else cell.numFmt = '#,##0';
                        }
                        applyCellBorder(cell, 'thin', 'thin', 'thin', 'thin', palette.borderThin);
                    });
                    widths[0] = Math.max(widths[0], Math.min(38, u.uso.length + 5));
                });

                const endRow = Math.max(startRow, totalRowIdx - 1);
                const tRow = ws.getRow(totalRowIdx);
                tRow.height = 23;
                for (let c = 1; c <= headers.length; c++) {
                    const cell = tRow.getCell(c);
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.totalBg } };
                    cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: palette.totalText } };
                    applyCellBorder(cell, 'medium', 'double', 'thin', 'thin', palette.borderStrong);
                }
                tRow.getCell(1).value = 'TOTAL';
                tRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'left' };

                tRow.getCell(2).value = sortedUses.length > 0 ? { formula: `SUM(B${startRow}:B${endRow})` } : 0;
                tRow.getCell(2).numFmt = '#,##0';
                tRow.getCell(2).alignment = { vertical: 'middle', horizontal: 'right' };

                tRow.getCell(3).value = sortedUses.length > 0 ? { formula: `SUM(C${startRow}:C${endRow})` } : 0;
                tRow.getCell(3).numFmt = '#,##0.00';
                tRow.getCell(3).alignment = { vertical: 'middle', horizontal: 'right' };

                tRow.getCell(4).value = sortedUses.length > 0 ? { formula: `SUM(D${startRow}:D${endRow})` } : 0;
                tRow.getCell(4).numFmt = '0.0%';
                tRow.getCell(4).alignment = { vertical: 'middle', horizontal: 'right' };

                tRow.getCell(5).value = sortedUses.length > 0 ? { formula: `SUM(E${startRow}:E${endRow})` } : 0;
                tRow.getCell(5).numFmt = '#,##0';
                tRow.getCell(5).alignment = { vertical: 'middle', horizontal: 'right' };

                tRow.getCell(6).value = sortedUses.length > 0 ? { formula: `SUM(F${startRow}:F${endRow})` } : 0;
                tRow.getCell(6).numFmt = '#,##0';
                tRow.getCell(6).alignment = { vertical: 'middle', horizontal: 'right' };

                widths.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
                return;
            }

            // -----------------------------------------------------------------
            // 3. TABLA: GENERAL (Cuadro General de Espacios e Inventario)
            // -----------------------------------------------------------------
            if (tableType === 'General') {
                const sorted = [...records].sort((a, b) =>
                    includePlantCol && a.planta !== b.planta
                        ? naturalCodeCompare(a.planta, b.planta)
                        : naturalCodeCompare(a.esp.codigo, b.esp.codigo)
                );
                const headers = includePlantCol
                    ? ['Planta', 'Código', 'Nombre', 'Uso', 'Área (m²)', 'Aforo CTE', 'Aforo Real', 'Cód. IT', 'Equipamiento Total']
                    : ['Código', 'Nombre', 'Uso', 'Área (m²)', 'Aforo CTE', 'Aforo Real', 'Cód. IT', 'Equipamiento Total'];
                const numCols = headers.length;
                setupBanner(numCols, true);
                styleHeaderRow(4, headers);

                const colOffset = includePlantCol ? 1 : 0;
                const widths = includePlantCol ? [15, 12, 24, 19, 13, 12, 12, 14, 48] : [12, 25, 20, 13, 12, 12, 14, 52];
                const startRow = 5;

                sorted.forEach((rec, idx) => {
                    const rIdx = startRow + idx;
                    const row = ws.getRow(rIdx);
                    const esp = rec.esp;
                    const aforoCte = calcAforoCTE(esp.uso, esp.area);

                    // Construir texto estructurado por categoría igual que el LISP
                    const catLines = [];
                    const usedKeys = new Set();
                    Object.keys(CAT_EQUIP).forEach(catName => {
                        const itemsInCat = [];
                        CAT_EQUIP[catName].forEach(itemLabel => {
                            const k = makeEquipKey(catName, itemLabel);
                            const qty = esp.equipamiento[k] || 0;
                            if (qty > 0) {
                                itemsInCat.push(`${itemLabel}: ${qty}`);
                                usedKeys.add(k);
                            }
                        });
                        if (itemsInCat.length > 0) {
                            catLines.push(`[${catName}] ${itemsInCat.join(', ')}`);
                        }
                    });
                    // Posibles claves extra
                    Object.entries(esp.equipamiento || {}).forEach(([k, qty]) => {
                        if (qty > 0 && !usedKeys.has(k) && !NON_EQUIP_KEYS.has(k.toUpperCase())) {
                            catLines.push(`[Otros] ${k}: ${qty}`);
                        }
                    });

                    const equipText = catLines.join('\n');
                    const estimatedLines = catLines.reduce((acc, ln) => acc + Math.max(1, Math.ceil(ln.length / 46)), 0);
                    row.height = Math.max(21, estimatedLines * 14.5 + 6);

                    const vals = includePlantCol
                        ? [rec.planta, esp.codigo, esp.nombre || '', esp.uso, Number((esp.area || 0).toFixed(2)), aforoCte, esp.ocuReal || 0, esp.codIt || '', equipText]
                        : [esp.codigo, esp.nombre || '', esp.uso, Number((esp.area || 0).toFixed(2)), aforoCte, esp.ocuReal || 0, esp.codIt || '', equipText];

                    const isZebra = idx % 2 === 1;
                    vals.forEach((v, cIdx) => {
                        const cell = row.getCell(cIdx + 1);
                        cell.value = v;
                        cell.font = {
                            name: 'Calibri',
                            size: cIdx === numCols - 1 ? 9.5 : 10,
                            bold: cIdx === colOffset,
                            color: { argb: cIdx === colOffset ? palette.accentText : 'FF1E293B' }
                        };
                        if (isZebra) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.zebraBg } };

                        if (cIdx === colOffset || cIdx === colOffset + 6) {
                            cell.alignment = { vertical: 'middle', horizontal: 'center' };
                        } else if (cIdx >= colOffset + 3 && cIdx <= colOffset + 5) {
                            cell.alignment = { vertical: 'middle', horizontal: 'right' };
                            cell.numFmt = cIdx === colOffset + 3 ? '#,##0.00' : '#,##0';
                        } else {
                            cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
                        }
                        applyCellBorder(cell, 'thin', 'thin', 'thin', 'thin', palette.borderThin);
                    });
                });

                const endRow = Math.max(startRow, startRow + sorted.length - 1);
                const totalRowIdx = startRow + sorted.length;
                const tRow = ws.getRow(totalRowIdx);
                tRow.height = 23;
                for (let c = 1; c <= numCols; c++) {
                    const cell = tRow.getCell(c);
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.totalBg } };
                    cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: palette.totalText } };
                    applyCellBorder(cell, 'medium', 'double', 'thin', 'thin', palette.borderStrong);
                }
                tRow.getCell(1).value = 'TOTAL';
                tRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' };

                const areaColLetter = colNumberToLetter(colOffset + 4);
                const cteColLetter = colNumberToLetter(colOffset + 5);
                const realColLetter = colNumberToLetter(colOffset + 6);

                const cArea = tRow.getCell(colOffset + 4);
                cArea.value = sorted.length > 0 ? { formula: `SUM(${areaColLetter}${startRow}:${areaColLetter}${endRow})` } : 0;
                cArea.numFmt = '#,##0.00';
                cArea.alignment = { vertical: 'middle', horizontal: 'right' };

                const cCte = tRow.getCell(colOffset + 5);
                cCte.value = sorted.length > 0 ? { formula: `SUM(${cteColLetter}${startRow}:${cteColLetter}${endRow})` } : 0;
                cCte.numFmt = '#,##0';
                cCte.alignment = { vertical: 'middle', horizontal: 'right' };

                const cReal = tRow.getCell(colOffset + 6);
                cReal.value = sorted.length > 0 ? { formula: `SUM(${realColLetter}${startRow}:${realColLetter}${endRow})` } : 0;
                cReal.numFmt = '#,##0';
                cReal.alignment = { vertical: 'middle', horizontal: 'right' };

                widths.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
                return;
            }

            // -----------------------------------------------------------------
            // 4. TABLA: CÓDIGOS (Listado Cruzado de Códigos)
            // -----------------------------------------------------------------
            if (tableType === 'Codigos') {
                const sorted = [...records].sort((a, b) =>
                    includePlantCol && a.planta !== b.planta
                        ? naturalCodeCompare(a.planta, b.planta)
                        : naturalCodeCompare(a.esp.codigo, b.esp.codigo)
                );
                const headers = includePlantCol
                    ? ['Planta', 'Código', 'Nombre', 'Uso', 'Cód. REAL', 'SIGMA', 'BULLET', 'Cód. IT']
                    : ['Código', 'Nombre', 'Uso', 'Cód. REAL', 'SIGMA', 'BULLET', 'Cód. IT'];
                const numCols = headers.length;
                setupBanner(numCols, true);
                styleHeaderRow(4, headers);

                const colOffset = includePlantCol ? 1 : 0;
                const widths = includePlantCol ? [15, 13, 28, 20, 16, 16, 16, 16] : [13, 30, 20, 16, 16, 16, 16];
                const startRow = 5;

                sorted.forEach((rec, idx) => {
                    const rIdx = startRow + idx;
                    const row = ws.getRow(rIdx);
                    row.height = 20;
                    const esp = rec.esp;
                    const vals = includePlantCol
                        ? [rec.planta, esp.codigo, esp.nombre || '', esp.uso, esp.codReal || '', esp.sigma || '', esp.bul || '', esp.codIt || '']
                        : [esp.codigo, esp.nombre || '', esp.uso, esp.codReal || '', esp.sigma || '', esp.bul || '', esp.codIt || ''];

                    const isZebra = idx % 2 === 1;
                    vals.forEach((v, cIdx) => {
                        const cell = row.getCell(cIdx + 1);
                        cell.value = v;
                        cell.font = {
                            name: 'Calibri',
                            size: 10,
                            bold: cIdx === colOffset,
                            color: { argb: cIdx === colOffset ? palette.accentText : 'FF1E293B' }
                        };
                        if (isZebra) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.zebraBg } };
                        cell.alignment = {
                            vertical: 'middle',
                            horizontal: (cIdx === colOffset + 1 || cIdx === colOffset + 2) ? 'left' : 'center'
                        };
                        applyCellBorder(cell, 'thin', 'thin', 'thin', 'thin', palette.borderThin);
                    });
                });

                widths.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
                return;
            }

            // -----------------------------------------------------------------
            // 5. TABLA: INVENTARIO (Desglose por espacio + Celdas combinadas + Resumen Total)
            // -----------------------------------------------------------------
            if (tableType === 'Inventario') {
                const allowedGroups = new Set(invSelectedGroups || ALL_INVENTORY_GROUPS);
                const detailRows = [];

                records.forEach(rec => {
                    const esp = rec.esp;
                    Object.entries(esp.equipamiento || {}).forEach(([rawKey, qty]) => {
                        const upKey = String(rawKey || '').trim().toUpperCase();
                        if (!upKey || NON_EQUIP_KEYS.has(upKey)) return;
                        const nQty = parseInt(qty, 10) || 0;
                        if (nQty <= 0) return;
                        const info = EQUIP_CANONICAL_INFO[upKey] || {
                            label: rawKey,
                            category: 'Otros',
                            theme: 'Otros'
                        };
                        if (!allowedGroups.has(info.theme)) return;

                        detailRows.push({
                            planta: rec.planta,
                            codigo: esp.codigo,
                            nombre: esp.nombre || esp.uso,
                            theme: info.theme,
                            item: info.label,
                            qty: nQty
                        });
                    });
                });

                detailRows.sort((a, b) => {
                    if (includePlantCol && a.planta !== b.planta) return naturalCodeCompare(a.planta, b.planta);
                    if (a.codigo !== b.codigo) return naturalCodeCompare(a.codigo, b.codigo);
                    if (a.theme !== b.theme) return a.theme.localeCompare(b.theme, 'es');
                    return a.item.localeCompare(b.item, 'es');
                });

                const headers = includePlantCol
                    ? ['Planta', 'Código', 'Categoría', 'Elemento', 'Uds.']
                    : ['Código', 'Categoría', 'Elemento', 'Uds.'];
                const numCols = headers.length;
                setupBanner(numCols, false);
                styleHeaderRow(4, headers);

                const colOffset = includePlantCol ? 1 : 0;
                const widths = includePlantCol ? [16, 14, 18, 32, 11] : [14, 18, 34, 12];
                const startRow = 5;

                if (detailRows.length === 0) {
                    const lastColLetter = colNumberToLetter(numCols);
                    ws.mergeCells(`A5:${lastColLetter}5`);
                    const emptyCell = ws.getCell('A5');
                    emptyCell.value = 'No se encontraron elementos de equipamiento en los grupos y espacios seleccionados.';
                    emptyCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF64748B' } };
                    emptyCell.alignment = { vertical: 'middle', horizontal: 'center' };
                    ws.getRow(5).height = 24;
                    widths.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
                    return;
                }

                // Renderizar filas de detalle
                detailRows.forEach((dr, idx) => {
                    const rIdx = startRow + idx;
                    const row = ws.getRow(rIdx);
                    row.height = 20;
                    const vals = includePlantCol
                        ? [dr.planta, dr.codigo, dr.theme, dr.item, dr.qty]
                        : [dr.codigo, dr.theme, dr.item, dr.qty];

                    vals.forEach((v, cIdx) => {
                        const cell = row.getCell(cIdx + 1);
                        cell.value = v;
                        cell.font = {
                            name: 'Calibri',
                            size: 10,
                            bold: cIdx === colOffset,
                            color: { argb: cIdx === colOffset ? palette.accentText : 'FF1E293B' }
                        };
                        if (cIdx === numCols - 1) {
                            cell.alignment = { vertical: 'middle', horizontal: 'right' };
                            cell.numFmt = '#,##0';
                        } else if (cIdx <= colOffset + 1) {
                            cell.alignment = { vertical: 'middle', horizontal: 'center' };
                        } else {
                            cell.alignment = { vertical: 'middle', horizontal: 'left' };
                        }
                        applyCellBorder(cell, 'thin', 'thin', 'thin', 'thin', palette.borderThin);
                    });
                });

                // Combinar verticalmente celdas repetidas de Código y Categoría (igual que el LISP)
                let startCodRow = startRow;
                let startCatRow = startRow;
                const codColIdx = colOffset + 1;
                const catColIdx = colOffset + 2;

                for (let i = 1; i <= detailRows.length; i++) {
                    const prev = detailRows[i - 1];
                    const curr = detailRows[i];
                    const sameCod = curr && curr.codigo === prev.codigo && (!includePlantCol || curr.planta === prev.planta);
                    const sameCat = sameCod && curr.theme === prev.theme;

                    if (!sameCat) {
                        const endCatRow = startRow + i - 1;
                        if (endCatRow > startCatRow) {
                            ws.mergeCells(startCatRow, catColIdx, endCatRow, catColIdx);
                            const mCat = ws.getCell(startCatRow, catColIdx);
                            mCat.alignment = { vertical: 'middle', horizontal: 'center' };
                        }
                        startCatRow = startRow + i;
                    }

                    if (!sameCod) {
                        const endCodRow = startRow + i - 1;
                        if (endCodRow > startCodRow) {
                            ws.mergeCells(startCodRow, codColIdx, endCodRow, codColIdx);
                            const mCod = ws.getCell(startCodRow, codColIdx);
                            mCod.alignment = { vertical: 'middle', horizontal: 'center' };
                        }
                        startCodRow = startRow + i;
                    }
                }

                const endDetailRow = startRow + detailRows.length - 1;
                const qtyColLetter = colNumberToLetter(numCols);
                const subTotalRowIdx = endDetailRow + 1;
                const stRow = ws.getRow(subTotalRowIdx);
                stRow.height = 22;

                for (let c = 1; c <= numCols; c++) {
                    const cell = stRow.getCell(c);
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.totalBg } };
                    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: palette.totalText } };
                    applyCellBorder(cell, 'medium', 'double', 'thin', 'thin', palette.borderStrong);
                }
                stRow.getCell(1).value = 'TOTAL UNIDADES INVENTARIO';
                stRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'left' };
                const stQtyCell = stRow.getCell(numCols);
                stQtyCell.value = { formula: `SUM(${qtyColLetter}${startRow}:${qtyColLetter}${endDetailRow})` };
                stQtyCell.numFmt = '#,##0';
                stQtyCell.alignment = { vertical: 'middle', horizontal: 'right' };

                // Cuadro Resumen Consolidado de Elementos al pie
                const summaryStartRow = subTotalRowIdx + 2;
                const summaryMap = {};
                detailRows.forEach(dr => {
                    const key = `${dr.theme}|||${dr.item}`;
                    if (!summaryMap[key]) summaryMap[key] = { theme: dr.theme, item: dr.item, totalQty: 0 };
                    summaryMap[key].totalQty += dr.qty;
                });
                const summaryList = Object.values(summaryMap).sort((a, b) =>
                    a.theme !== b.theme ? a.theme.localeCompare(b.theme, 'es') : a.item.localeCompare(b.item, 'es')
                );

                const sumTitleRow = ws.getRow(summaryStartRow);
                sumTitleRow.height = 22;
                const sHeaders = includePlantCol
                    ? ['', 'RESUMEN CONSOLIDADO', 'Categoría', 'Elemento', 'Total Uds.']
                    : ['RESUMEN CONSOLIDADO', 'Categoría', 'Elemento', 'Total Uds.'];
                sHeaders.forEach((h, i) => {
                    const cell = sumTitleRow.getCell(i + 1);
                    cell.value = h;
                    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: palette.subHeaderText } };
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.subHeaderBg } };
                    cell.alignment = { vertical: 'middle', horizontal: i === sHeaders.length - 1 ? 'right' : 'center' };
                    applyCellBorder(cell, 'medium', 'thin', 'thin', 'thin', palette.borderStrong);
                });

                // Agrupar el resumen por tema (con cabecera + subtotal por cada grupo y TOTAL GENERAL al pie)
                const themeGroupsOrder = [];
                const themeGroupsMap = {};
                summaryList.forEach(entry => {
                    if (!themeGroupsMap[entry.theme]) {
                        themeGroupsMap[entry.theme] = [];
                        themeGroupsOrder.push(entry.theme);
                    }
                    themeGroupsMap[entry.theme].push(entry);
                });

                let curSumRow = summaryStartRow + 1;
                const groupHeaderRows = [];

                themeGroupsOrder.forEach(themeName => {
                    const grpItems = themeGroupsMap[themeName];
                    const grpHdrRowIdx = curSumRow;
                    groupHeaderRows.push(grpHdrRowIdx);
                    const firstItemRow = grpHdrRowIdx + 1;
                    const lastItemRow = grpHdrRowIdx + grpItems.length;

                    const gRow = ws.getRow(grpHdrRowIdx);
                    gRow.height = 20;
                    for (let c = colOffset + 1; c <= numCols; c++) {
                        const cell = gRow.getCell(c);
                        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.zebraBg } };
                        cell.font = { name: 'Calibri', size: 9.5, bold: true, color: { argb: palette.accentText } };
                        applyCellBorder(cell, 'thin', 'thin', 'thin', 'thin', palette.borderThin);
                    }
                    const lblCell = gRow.getCell(colOffset + 1);
                    lblCell.value = `TOTAL ${themeName.toUpperCase()}`;
                    lblCell.alignment = { vertical: 'middle', horizontal: 'left' };

                    const gTotCell = gRow.getCell(numCols);
                    gTotCell.value = { formula: `SUM(${qtyColLetter}${firstItemRow}:${qtyColLetter}${lastItemRow})` };
                    gTotCell.numFmt = '#,##0';
                    gTotCell.alignment = { vertical: 'middle', horizontal: 'right' };

                    curSumRow++;

                    grpItems.forEach((item, idx) => {
                        const rIdx = curSumRow;
                        const row = ws.getRow(rIdx);
                        row.height = 19;
                        const vals = includePlantCol
                            ? ['', idx + 1, item.theme, item.item, item.totalQty]
                            : [idx + 1, item.theme, item.item, item.totalQty];
                        vals.forEach((v, cIdx) => {
                            const cell = row.getCell(cIdx + 1);
                            cell.value = v;
                            cell.font = { name: 'Calibri', size: 9.5, color: { argb: 'FF1E293B' } };
                            if (cIdx === numCols - 1) {
                                cell.alignment = { vertical: 'middle', horizontal: 'right' };
                                cell.numFmt = '#,##0';
                            } else if (cIdx <= colOffset + 1) {
                                cell.alignment = { vertical: 'middle', horizontal: 'center' };
                            } else {
                                cell.alignment = { vertical: 'middle', horizontal: 'left' };
                            }
                            applyCellBorder(cell, 'thin', 'thin', 'thin', 'thin', palette.borderThin);
                        });
                        curSumRow++;
                    });
                });

                const sumTotalRowIdx = curSumRow;
                const sumTotRow = ws.getRow(sumTotalRowIdx);
                sumTotRow.height = 22;
                for (let c = 1; c <= numCols; c++) {
                    const cell = sumTotRow.getCell(c);
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.totalBg } };
                    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: palette.totalText } };
                    applyCellBorder(cell, 'medium', 'double', 'thin', 'thin', palette.borderStrong);
                }
                sumTotRow.getCell(colOffset + 1).value = 'TOTAL GENERAL';
                sumTotRow.getCell(colOffset + 1).alignment = { vertical: 'middle', horizontal: 'left' };
                const sumTotQtyCell = sumTotRow.getCell(numCols);
                sumTotQtyCell.value = groupHeaderRows.length > 0
                    ? { formula: groupHeaderRows.map(r => `${qtyColLetter}${r}`).join('+') }
                    : 0;
                sumTotQtyCell.numFmt = '#,##0';
                sumTotQtyCell.alignment = { vertical: 'middle', horizontal: 'right' };

                widths.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
            }
        }

        async function generateAndDownloadExcel() {
            if (typeof ExcelJS === 'undefined') {
                alert('Error: No se ha cargado la librería ExcelJS. Revisa la conexión a internet o recarga la página.');
                return;
            }
            if (!currentFloorId || Object.keys(floorsData).length === 0) {
                alert('No hay datos de plantas cargados.');
                return;
            }

            if (xlSelectedScopeMode === 'custom_spaces' && xlCustomSelectedSpaceIndices.size === 0) {
                alert('Selecciona al menos un espacio en la lista para exportar la tabla Excel.');
                return;
            }

            const selectedInvGroups = Array.from(document.querySelectorAll('.xl-inv-grp:checked')).map(cb => cb.value);
            if (xlSelectedTableType === 'Inventario' && selectedInvGroups.length === 0) {
                alert('Selecciona al menos un grupo de equipamiento para el inventario.');
                return;
            }

            const projTitle = (document.getElementById('xlProjectTitleInput').value || '').trim();
            if (projTitle) localStorage.setItem('arch_excel_project', projTitle);
            else localStorage.removeItem('arch_excel_project');

            const palette = getExcelPalette(document.getElementById('xlThemePaletteSelect').value);
            const workbook = new ExcelJS.Workbook();
            workbook.creator = currentSessionUser?.name || 'ARCH Field App';
            workbook.created = new Date();

            const usedSheetNames = new Set();
            let fileBaseName = '';

            if (xlSelectedScopeMode === 'all_floor') {
                const floor = floorsData[currentFloorId];
                const records = floor.espacios.map(esp => ({ planta: floor.nombre, esp }));
                const sName = sanitizeSheetName(`${xlSelectedTableType}_${floor.nombre}`, usedSheetNames);
                buildFormattedWorksheet(workbook, sName, xlSelectedTableType, records, `Planta ${floor.nombre}`, false, palette, selectedInvGroups);
                fileBaseName = `${xlSelectedTableType}_${floor.nombre}`;
            } else if (xlSelectedScopeMode === 'custom_spaces') {
                const floor = floorsData[currentFloorId];
                const records = Array.from(xlCustomSelectedSpaceIndices)
                    .sort((a, b) => a - b)
                    .map(idx => floor.espacios[idx])
                    .filter(Boolean)
                    .map(esp => ({ planta: floor.nombre, esp }));
                const sName = sanitizeSheetName(`${xlSelectedTableType}_Seleccion`, usedSheetNames);
                buildFormattedWorksheet(workbook, sName, xlSelectedTableType, records, `${floor.nombre} (${records.length} espacios seleccionados)`, false, palette, selectedInvGroups);
                fileBaseName = `${xlSelectedTableType}_${floor.nombre}_Seleccion`;
            } else {
                const allFloors = Object.values(floorsData);
                const layoutMode = document.getElementById('xlMultiFloorLayout').value;
                if (layoutMode === 'single_combined' || allFloors.length === 1) {
                    const combinedRecords = [];
                    allFloors.forEach(f => {
                        f.espacios.forEach(esp => combinedRecords.push({ planta: f.nombre, esp }));
                    });
                    const sName = sanitizeSheetName(`${xlSelectedTableType}_Todas`, usedSheetNames);
                    buildFormattedWorksheet(workbook, sName, xlSelectedTableType, combinedRecords, `Todas las plantas (${allFloors.length})`, true, palette, selectedInvGroups);
                    fileBaseName = `${xlSelectedTableType}_Todas_Plantas`;
                } else {
                    const allRecords = [];
                    allFloors.forEach(f => {
                        f.espacios.forEach(esp => allRecords.push({ planta: f.nombre, esp }));
                    });
                    const sumName = sanitizeSheetName(`Resumen_${xlSelectedTableType}`, usedSheetNames);
                    buildFormattedWorksheet(workbook, sumName, xlSelectedTableType, allRecords, `Global todas las plantas (${allFloors.length})`, true, palette, selectedInvGroups);
                    allFloors.forEach(f => {
                        const fRecs = f.espacios.map(esp => ({ planta: f.nombre, esp }));
                        const fSheet = sanitizeSheetName(`${xlSelectedTableType}_${f.nombre}`, usedSheetNames);
                        buildFormattedWorksheet(workbook, fSheet, xlSelectedTableType, fRecs, `Planta ${f.nombre}`, false, palette, selectedInvGroups);
                    });
                    fileBaseName = `${xlSelectedTableType}_Todas_Plantas`;
                }
            }

            try {
                const buffer = await workbook.xlsx.writeBuffer();
                const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                const fecha = new Date().toISOString().split('T')[0];
                const safeBase = fileBaseName.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+/g, '_');
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `${safeBase}_${fecha}.xlsx`;
                a.click();
                closeExcelExportModal();
            } catch (err) {
                alert('Error al generar el archivo Excel: ' + err.message);
            }
        }

        // =========================================================================
        // MÓDULO DE PLANO ARQUITECTÓNICO PDF DE FONDO + CALIBRACIÓN POR 2 PUNTOS (v15.3)
        // =========================================================================
        const PDF_ASSOC_KEY = 'arch_pdf_floor_associations_v1';
        let pdfCalibState = {
            active: false,
            step: 0, // 1: PDF pt A, 2: CAD pt A, 3: PDF pt B, 4: CAD pt B
            points: []
        };

        function ensurePdfImageLoaded(pdfLayer) {
            if (!pdfLayer || !pdfLayer.imgDataUrl) return null;
            if (pdfLayer._imgObj && pdfLayer._imgObj.complete) return pdfLayer._imgObj;
            if (!pdfLayer._imgObj) {
                const img = new Image();
                img.src = pdfLayer.imgDataUrl;
                img.onload = () => {
                    pdfLayer._ready = true;
                    redrawAll();
                };
                pdfLayer._imgObj = img;
            }
            return pdfLayer._imgObj;
        }

        function computeDefaultPdfTransform(floor, imgWidth, imgHeight) {
            let minX = 0, minY = 0, maxX = imgWidth, maxY = imgHeight;
            if (floor && Array.isArray(floor.espacios) && floor.espacios.length > 0) {
                minX = Infinity; minY = Infinity; maxX = -Infinity; maxY = -Infinity;
                floor.espacios.forEach(e => e.puntos.forEach(p => {
                    if (p.x < minX) minX = p.x;
                    if (p.x > maxX) maxX = p.x;
                    if (p.y < minY) minY = p.y;
                    if (p.y > maxY) maxY = p.y;
                }));
                if (!isFinite(minX)) { minX = 0; minY = 0; maxX = imgWidth; maxY = imgHeight; }
            }
            const cadW = Math.max(1, maxX - minX);
            const cadH = Math.max(1, maxY - minY);
            const scaleFit = Math.min(cadW / imgWidth, cadH / imgHeight);
            const drawW = imgWidth * scaleFit;
            const drawH = imgHeight * scaleFit;
            const originX = minX + (cadW - drawW) / 2;
            const originY = minY + (cadH - drawH) / 2;
            // Mapeo de píxel PDF (px, py con py hacia abajo desde arriba) a mundo CAD (wx, wy con wy hacia arriba):
            // wx = originX + px * scaleFit
            // wy = (originY + drawH) - py * scaleFit
            return {
                a: scaleFit,
                b: 0,
                c: 0,
                d: -scaleFit,
                tx: originX,
                ty: originY + drawH
            };
        }

        function pdfPixelToWorld(px, py, t) {
            return {
                x: t.a * px + t.c * py + t.tx,
                y: t.b * px + t.d * py + t.ty
            };
        }

        function worldToPdfPixel(wx, wy, t) {
            const det = (t.a * t.d) - (t.b * t.c);
            if (!det || Math.abs(det) < 1e-12) return { px: 0, py: 0 };
            const dx = wx - t.tx;
            const dy = wy - t.ty;
            return {
                px: (t.d * dx - t.c * dy) / det,
                py: (-t.b * dx + t.a * dy) / det
            };
        }

        function drawPdfUnderlay() {
            if (!currentFloorId) return;
            const floor = floorsData[currentFloorId];
            const pdf = floor.pdfLayer;
            if (!pdf || pdf.visible === false || !pdf.imgDataUrl) return;

            const img = ensurePdfImageLoaded(pdf);
            if (!img || !img.complete || img.naturalWidth === 0) return;

            if (!pdf.transform) {
                pdf.transform = computeDefaultPdfTransform(floor, pdf.imgWidth || img.naturalWidth, pdf.imgHeight || img.naturalHeight);
            }
            const t = pdf.transform;

            ctxPlano.save();
            ctxPlano.globalAlpha = pdf.opacity !== undefined ? pdf.opacity : 0.65;
            // Transformar de espacio de píxel PDF (px, py) a espacio de pantalla (sx, sy)
            // sx = offsetX + scale * (t.a * px + t.c * py + t.tx)
            // sy = offsetY - scale * (t.b * px + t.d * py + t.ty)
            const mA = scale * t.a;
            const mB = -scale * t.b;
            const mC = scale * t.c;
            const mD = -scale * t.d;
            const mE = offsetX + scale * t.tx;
            const mF = offsetY - scale * t.ty;
            ctxPlano.transform(mA, mB, mC, mD, mE, mF);
            ctxPlano.drawImage(img, 0, 0);
            ctxPlano.restore();

            if (pdfCalibState.active && pdfCalibState.points.length > 0) {
                drawCalibrationMarkers();
            }
        }

        function drawAnotaciones() {
            if (!currentFloorId) return;
            const anotaciones = floorsData[currentFloorId].anotaciones || [];
            const strokes = isDrawing && drawTool === 'pen' && currentStroke ? [...anotaciones, currentStroke] : anotaciones;
            ctxDraw.lineCap = 'round'; ctxDraw.lineJoin = 'round';
            strokes.forEach(s => {
                if(!s || !s.points || s.points.length < 2) return;
                ctxDraw.lineWidth = s.width || 4; ctxDraw.strokeStyle = s.color || '#ef4444';
                ctxDraw.beginPath(); ctxDraw.moveTo(toScreenX(s.points[0].x), toScreenY(s.points[0].y));
                for(let i=1; i<s.points.length; i++) ctxDraw.lineTo(toScreenX(s.points[i].x), toScreenY(s.points[i].y));
                ctxDraw.stroke();
            });
            if (pdfCalibState.active && pdfCalibState.points.length > 0) {
                drawCalibrationMarkers();
            }
        }

        function drawCalibrationMarkers() {
            const labels = ['PDF A', 'CAD A', 'PDF B', 'CAD B'];
            const colors = ['#38bdf8', '#22c55e', '#f59e0b', '#f43f5e'];
            ctxDraw.save();
            pdfCalibState.points.forEach((pt, idx) => {
                const sx = toScreenX(pt.x);
                const sy = toScreenY(pt.y);
                const col = colors[idx] || '#facc15';
                ctxDraw.strokeStyle = col;
                ctxDraw.fillStyle = col;
                ctxDraw.lineWidth = 2;
                ctxDraw.beginPath();
                ctxDraw.arc(sx, sy, 8, 0, Math.PI * 2);
                ctxDraw.stroke();

                ctxDraw.beginPath();
                ctxDraw.moveTo(sx - 13, sy); ctxDraw.lineTo(sx + 13, sy);
                ctxDraw.moveTo(sx, sy - 13); ctxDraw.lineTo(sx, sy + 13);
                ctxDraw.stroke();

                ctxDraw.font = '700 11px Inter, sans-serif';
                ctxDraw.fillText(labels[idx] || `P${idx + 1}`, sx + 10, sy - 8);
            });
            ctxDraw.restore();
        }

        function updatePdfBarUI() {
            const bar = document.getElementById('pdfControlBar');
            const btnPdfVis = document.getElementById('btnTogglePdfVis');
            const btnCsvVis = document.getElementById('btnToggleCsvVis');
            const controlsGroup = document.getElementById('pdfLayerControlsGroup');
            const slider = document.getElementById('pdfOpacitySlider');
            const valLbl = document.getElementById('pdfOpacityVal');

            if (!currentFloorId) {
                bar.classList.add('hidden');
                return;
            }
            const floor = floorsData[currentFloorId];
            const pdf = floor.pdfLayer;
            const csvOn = floor.csvVisible !== false;

            if (!pdf && csvOn) {
                bar.classList.add('hidden');
                return;
            }

            bar.classList.remove('hidden');

            if (csvOn) {
                btnCsvVis.textContent = '📐 CSV ON';
                btnCsvVis.className = 'px-2 py-1 rounded-lg text-[11px] font-bold bg-emerald-600 text-white shadow';
            } else {
                btnCsvVis.textContent = '📐 CSV OFF';
                btnCsvVis.className = 'px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-800 text-slate-400 border border-slate-700';
            }

            if (pdf) {
                btnPdfVis.classList.remove('hidden');
                controlsGroup.classList.remove('hidden');
                const pdfOn = pdf.visible !== false;
                if (pdfOn) {
                    btnPdfVis.textContent = '👁️ PDF ON';
                    btnPdfVis.className = 'px-2 py-1 rounded-lg text-[11px] font-bold bg-sky-600 text-white shadow';
                } else {
                    btnPdfVis.textContent = '🚫 PDF OFF';
                    btnPdfVis.className = 'px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-800 text-slate-400 border border-slate-700';
                }
                const pct = Math.round((pdf.opacity !== undefined ? pdf.opacity : 0.65) * 100);
                slider.value = pct;
                valLbl.textContent = `${pct}%`;
            } else {
                btnPdfVis.classList.add('hidden');
                controlsGroup.classList.add('hidden');
            }
        }

        function toggleCsvVisibility() {
            if (!currentFloorId) return;
            const floor = floorsData[currentFloorId];
            floor.csvVisible = (floor.csvVisible === false) ? true : false;
            updatePdfBarUI();
            scheduleAutosave();
            redrawAll();
        }

        function togglePdfVisibility() {
            if (!currentFloorId || !floorsData[currentFloorId].pdfLayer) return;
            const pdf = floorsData[currentFloorId].pdfLayer;
            pdf.visible = (pdf.visible === false) ? true : false;
            savePdfAssociationByFloorName(floorsData[currentFloorId].nombre, pdf);
            updatePdfBarUI();
            scheduleAutosave();
            redrawAll();
        }

        function setPdfOpacity(val) {
            if (!currentFloorId || !floorsData[currentFloorId].pdfLayer) return;
            const pct = Math.max(10, Math.min(100, parseInt(val, 10) || 65));
            const pdf = floorsData[currentFloorId].pdfLayer;
            pdf.opacity = pct / 100;
            document.getElementById('pdfOpacityVal').textContent = `${pct}%`;
            savePdfAssociationByFloorName(floorsData[currentFloorId].nombre, pdf);
            scheduleAutosave();
            redrawAll();
        }

        let pendingPdfFile = null;
        let pendingPdfDoc = null;

        function openPdfLayerModal() {
            if (!currentFloorId) {
                document.getElementById('pdfFloorInput').click();
                return;
            }
            const floor = floorsData[currentFloorId];
            let modal = document.getElementById('pdfLayerModal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'pdfLayerModal';
                modal.className = 'hidden fixed inset-0 z-[110] bg-slate-950/95 backdrop-blur-sm flex items-center justify-center p-3';
                modal.innerHTML = `
                    <div class="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-4 shadow-2xl space-y-3">
                        <div class="flex justify-between items-center border-b border-slate-800 pb-2.5">
                            <h3 class="text-sm font-bold text-sky-400 flex items-center gap-2">🗺️ Plano Arquitectónico PDF de Fondo</h3>
                            <button onclick="closePdfLayerModal()" class="text-slate-400 hover:text-white bg-slate-800 px-2.5 py-1 rounded-lg text-xs font-bold">✕</button>
                        </div>
                        <div id="pdfModalCurrentStatus" class="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 space-y-1"></div>
                        <div class="space-y-2">
                            <button onclick="document.getElementById('pdfFloorInput').click()" class="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs py-2.5 px-3 rounded-xl shadow">📄 Seleccionar Archivo PDF...</button>
                            <div id="pdfPageSelectorBox" class="hidden bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between gap-2">
                                <span class="text-xs text-slate-300 font-semibold">Página del PDF:</span>
                                <select id="pdfPageSelect" onchange="renderSelectedPdfPage(this.value)" class="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-sky-400 font-bold outline-none"></select>
                            </div>
                        </div>
                        <div id="pdfModalActionsRow" class="hidden grid grid-cols-2 gap-2 pt-1">
                            <button onclick="closePdfLayerModal(); startPdfTwoPointCalibration();" class="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs py-2 px-3 rounded-xl shadow">📐 Calibrar 2 Puntos</button>
                            <button onclick="removePdfFromCurrentFloor()" class="bg-rose-900/70 hover:bg-rose-800 text-rose-200 border border-rose-500/40 font-bold text-xs py-2 px-3 rounded-xl">🗑️ Quitar PDF</button>
                        </div>
                    </div>`;
                document.body.appendChild(modal);
            }

            const statusEl = document.getElementById('pdfModalCurrentStatus');
            const actionsRow = document.getElementById('pdfModalActionsRow');
            const pageBox = document.getElementById('pdfPageSelectorBox');
            pageBox.classList.add('hidden');

            if (floor.pdfLayer) {
                const calLabel = floor.pdfLayer.calibrated ? 'Calibrado (2 puntos)' : 'Encuadre automático (sin calibrar)';
                statusEl.innerHTML = `
                    <div><strong>Planta:</strong> <span class="text-brand-400">${escapeHtml(floor.nombre)}</span></div>
                    <div><strong>PDF activo:</strong> ${escapeHtml(floor.pdfLayer.name)} (Pág. ${floor.pdfLayer.pageNum || 1})</div>
                    <div><strong>Estado:</strong> <span class="text-emerald-400">${calLabel}</span></div>`;
                actionsRow.classList.remove('hidden');
            } else {
                statusEl.innerHTML = `
                    <div><strong>Planta:</strong> <span class="text-brand-400">${escapeHtml(floor.nombre)}</span></div>
                    <div class="text-slate-400">No hay ningún plano PDF asociado a esta planta todavía.</div>`;
                actionsRow.classList.add('hidden');
            }

            modal.classList.remove('hidden');
        }

        function closePdfLayerModal() {
            const modal = document.getElementById('pdfLayerModal');
            if (modal) modal.classList.add('hidden');
        }

        async function handlePdfFloorUpload(event) {
            const file = event.target.files[0];
            event.target.value = '';
            if (!file) return;

            if (typeof pdfjsLib === 'undefined') {
                alert('Error: No se ha cargado la librería PDF.js para renderizar planos PDF.');
                return;
            }

            try {
                pendingPdfFile = file;
                const arrayBuffer = await file.arrayBuffer();
                const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                pendingPdfDoc = await loadingTask.promise;

                const numPages = pendingPdfDoc.numPages || 1;
                const pageBox = document.getElementById('pdfPageSelectorBox');
                const pageSelect = document.getElementById('pdfPageSelect');

                if (numPages > 1 && pageBox && pageSelect) {
                    pageSelect.innerHTML = '';
                    for (let p = 1; p <= numPages; p++) {
                        const opt = document.createElement('option');
                        opt.value = p;
                        opt.textContent = `Página ${p} de ${numPages}`;
                        pageSelect.appendChild(opt);
                    }
                    pageBox.classList.remove('hidden');
                } else if (pageBox) {
                    pageBox.classList.add('hidden');
                }

                await renderSelectedPdfPage(1);
            } catch (err) {
                alert('No se pudo leer el archivo PDF: ' + err.message);
            }
        }

        async function renderSelectedPdfPage(pageNumStr) {
            if (!pendingPdfDoc) return;
            const pageNum = Math.max(1, Math.min(pendingPdfDoc.numPages || 1, parseInt(pageNumStr, 10) || 1));
            const page = await pendingPdfDoc.getPage(pageNum);

            // Renderizar a escala de alta calidad (180 DPI aprox -> scale 2.2)
            const viewport = page.getViewport({ scale: 2.2 });
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = Math.round(viewport.width);
            tempCanvas.height = Math.round(viewport.height);
            const tCtx = tempCanvas.getContext('2d');
            tCtx.fillStyle = '#ffffff';
            tCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

            await page.render({ canvasContext: tCtx, viewport }).promise;
            const imgDataUrl = tempCanvas.toDataURL('image/jpeg', 0.88);

            let createdStandalone = false;
            if (!currentFloorId) {
                const baseName = (pendingPdfFile ? pendingPdfFile.name : 'Plano_PDF').replace(/\.[^/.]+$/, '');
                const newId = `floor_pdf_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
                floorsData[newId] = {
                    id: newId,
                    nombre: baseName,
                    espacios: [],
                    anotaciones: [],
                    capturas: [],
                    csvVisible: true,
                    pdfLayer: null
                };
                currentFloorId = newId;
                createdStandalone = true;
            }

            const floor = floorsData[currentFloorId];
            const prevOpacity = floor.pdfLayer?.opacity !== undefined ? floor.pdfLayer.opacity : 0.65;
            const newLayer = {
                name: pendingPdfFile ? pendingPdfFile.name : 'Plano.pdf',
                pageNum: pageNum,
                imgDataUrl: imgDataUrl,
                imgWidth: tempCanvas.width,
                imgHeight: tempCanvas.height,
                opacity: prevOpacity,
                visible: true,
                calibrated: false,
                transform: computeDefaultPdfTransform(floor, tempCanvas.width, tempCanvas.height)
            };

            floor.pdfLayer = newLayer;
            savePdfAssociationByFloorName(floor.nombre, newLayer);
            scheduleAutosave();
            closePdfLayerModal();

            if (createdStandalone) {
                updateFloorSelectorUI(currentFloorId);
            } else {
                updatePdfBarUI();
                redrawAll();
                if (floor.espacios.length > 0 && await askConfirm(`PDF "${newLayer.name}" (pág. ${pageNum}) cargado.\n\n¿Quieres calibrarlo ahora tocando 2 puntos conocidos para alinearlo exactamente con los recintos CSV?`, { ok: 'Calibrar', cancel: 'Más tarde' })) {
                    startPdfTwoPointCalibration();
                }
            }
        }

        function removePdfFromCurrentFloor() {
            if (!currentFloorId) return;
            const floor = floorsData[currentFloorId];
            floor.pdfLayer = null;
            removePdfAssociationByFloorName(floor.nombre);
            cancelPdfCalibration();
            scheduleAutosave();
            updatePdfBarUI();
            redrawAll();
            closePdfLayerModal();
        }

        function startPdfTwoPointCalibration() {
            if (!currentFloorId || !floorsData[currentFloorId].pdfLayer) {
                alert('Primero importa un plano PDF en esta planta.');
                return;
            }
            if (!floorsData[currentFloorId].espacios || floorsData[currentFloorId].espacios.length === 0) {
                alert('Para calibrar 2 puntos necesitas tener cargado también el CSV de espacios de esta planta.');
                return;
            }
            const floor = floorsData[currentFloorId];
            // Mostrar tanto PDF como CSV para poder tocar puntos en ambos
            floor.pdfLayer.visible = true;
            floor.csvVisible = true;
            setInteractionMode('select');
            updatePdfBarUI();

            pdfCalibState = {
                active: true,
                step: 1,
                points: []
            };
            document.getElementById('pdfCalibBanner').classList.remove('hidden');
            updateCalibrationBannerText();
            redrawAll();
        }

        function cancelPdfCalibration() {
            pdfCalibState = { active: false, step: 0, points: [] };
            const banner = document.getElementById('pdfCalibBanner');
            if (banner) banner.classList.add('hidden');
            redrawAll();
        }

        function updateCalibrationBannerText() {
            const el = document.getElementById('pdfCalibStepText');
            if (!el) return;
            const texts = {
                1: '1/4: Toca una esquina conocida en el plano PDF (Punto A)',
                2: '2/4: Toca esa MISMA esquina en el recinto CSV (Punto A)',
                3: '3/4: Toca una segunda esquina lejana en el plano PDF (Punto B)',
                4: '4/4: Toca esa MISMA segunda esquina en el recinto CSV (Punto B)'
            };
            el.textContent = texts[pdfCalibState.step] || '';
        }

        function registerPdfCalibrationTap(wx, wy) {
            if (!pdfCalibState.active || !currentFloorId) return;
            const now = Date.now();
            if ((now - lastCalibRegisterTime) < 320) return;
            lastCalibRegisterTime = now;

            const floor = floorsData[currentFloorId];
            const pdf = floor.pdfLayer;
            if (!pdf || !pdf.transform) return;

            const step = pdfCalibState.step;
            if (step === 1 || step === 3) {
                // Punto tocado en el PDF: guardar coordenadas de mundo para marcador y convertir a píxel PDF
                const pdfPx = worldToPdfPixel(wx, wy, pdf.transform);
                pdfCalibState.points.push({ x: wx, y: wy, pdfPx: pdfPx.px, pdfPy: pdfPx.py });
            } else if (step === 2 || step === 4) {
                // Punto tocado en el recinto CSV: guardar coordenadas de mundo CAD
                pdfCalibState.points.push({ x: wx, y: wy, cadX: wx, cadY: wy });
            }

            redrawAll();

            if (step < 4) {
                pdfCalibState.step = step + 1;
                updateCalibrationBannerText();
            } else {
                const pA_pdf = { px: pdfCalibState.points[0].pdfPx, py: pdfCalibState.points[0].pdfPy };
                const pA_cad = { x: pdfCalibState.points[1].cadX, y: pdfCalibState.points[1].cadY };
                const pB_pdf = { px: pdfCalibState.points[2].pdfPx, py: pdfCalibState.points[2].pdfPy };
                const pB_cad = { x: pdfCalibState.points[3].cadX, y: pdfCalibState.points[3].cadY };

                const newTransform = solveSimilarityTransformFromTwoPoints(pA_pdf, pA_cad, pB_pdf, pB_cad);
                if (newTransform) {
                    pdf.transform = newTransform;
                    pdf.calibrated = true;
                    savePdfAssociationByFloorName(floor.nombre, pdf);
                    scheduleAutosave();
                } else {
                    alert('Los dos puntos elegidos están demasiado cerca entre sí. Inténtalo de nuevo con dos esquinas separadas.');
                }
                cancelPdfCalibration();
            }
        }

        // Escala uniforme + traslación pura (SIN ROTACIÓN) para alinear 2 puntos PDF con 2 puntos CSV
function solveSimilarityTransformFromTwoPoints(u1, w1, u2, w2) {
    const dux = u2.px - u1.px;
    const duy = u2.py - u1.py;
    const distPdf = Math.hypot(dux, duy);
    if (distPdf < 1e-6) return null;

    const dwx = w2.x - w1.x;
    const dwy = w2.y - w1.y;
    const distCad = Math.hypot(dwx, dwy);
    if (distCad < 1e-6) return null;

    // Factor de escala uniforme entre distancia en CAD y distancia en píxeles PDF
    const s = distCad / distPdf;

    // Sin rotación (b = 0, c = 0): eje X hacia la derecha (+s), eje Y hacia arriba (-s)
    const a = s;
    const b = 0;
    const c = 0;
    const d = -s;

    // Traslación anclada en el Punto A
    const tx = w1.x - (a * u1.px);
    const ty = w1.y - (d * u1.py);

    return { a, b, c, d, tx, ty };
}
    

        // =========================================================================
        // MÓDULO DE TOMA DE DATOS POR VOZ CON API DE OPENAI (TRANSCRIPCIÓN + JSON)
        // =========================================================================
        let voiceMediaRecorder = null;
        let voiceAudioChunks = [];
        let voiceMediaStream = null;
        let voiceRecordInterval = null;
        let voiceRecordStartTime = 0;
        let voiceIsRecording = false;
        let voiceParsedProposal = null;

        function openVoiceDictationModal() {
            if (!currentFloorId || selectedSpaceIndex === -1) {
                alert('Selecciona primero un espacio en el plano para dictar sus datos.');
                return;
            }
            const apiKey = (typeof getOpenAIApiKey === 'function') ? getOpenAIApiKey() : (localStorage.getItem('arch_openai_api_key') || '').trim();
            if (!apiKey) {
                alert('Configura primero tu clave API de OpenAI en el panel de Permisos (🔐).');
                return;
            }
            closeVK();
            const esp = floorsData[currentFloorId].espacios[selectedSpaceIndex];
            document.getElementById('voiceSpaceHeader').textContent = `🎙️ Dictado por Voz — ${esp.codigo} (${esp.uso})`;
            document.getElementById('voiceTranscriptInput').value = '';
            voiceParsedProposal = null;
            resetVoiceRecordingUI();
            renderVoiceParsedPreview(null);
            document.getElementById('voiceDictationModal').classList.remove('hidden');
        }

        function closeVoiceDictationModal() {
            stopVoiceStreamCleanup();
            document.getElementById('voiceDictationModal').classList.add('hidden');
        }

        function stopVoiceStreamCleanup() {
            clearInterval(voiceRecordInterval);
            voiceRecordInterval = null;
            voiceIsRecording = false;
            if (voiceMediaRecorder && voiceMediaRecorder.state !== 'inactive') {
                try { voiceMediaRecorder.stop(); } catch (e) {}
            }
            voiceMediaRecorder = null;
            if (voiceMediaStream) {
                try { voiceMediaStream.getTracks().forEach(t => t.stop()); } catch (e) {}
                voiceMediaStream = null;
            }
        }

        function resetVoiceRecordingUI(statusMsg = 'Listo para grabar') {
            const btn = document.getElementById('btnVoiceRecordToggle');
            const st = document.getElementById('voiceStatusText');
            const tm = document.getElementById('voiceRecordTimer');
            if (st) {
                st.textContent = statusMsg;
                st.className = 'text-slate-300 font-semibold';
            }
            if (tm) tm.textContent = '00:00';
            if (btn) {
                btn.disabled = false;
                btn.className = 'w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-sky-600 hover:bg-sky-500 shadow-lg transition-all flex items-center justify-center gap-2';
                btn.innerHTML = '<span>🎙️</span><span>Iniciar Grabación de Voz</span>';
            }
        }

        function getSupportedAudioMimeInfo() {
            if (typeof MediaRecorder === 'undefined') return { mimeType: '', ext: 'webm' };
            const candidates = [
                { mimeType: 'audio/mp4', ext: 'mp4' },
                { mimeType: 'audio/webm;codecs=opus', ext: 'webm' },
                { mimeType: 'audio/webm', ext: 'webm' },
                { mimeType: 'audio/ogg;codecs=opus', ext: 'ogg' },
                { mimeType: 'audio/aac', ext: 'm4a' }
            ];
            for (const c of candidates) {
                if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c.mimeType)) {
                    return c;
                }
            }
            return { mimeType: '', ext: 'webm' };
        }

        async function toggleVoiceRecording() {
            if (voiceIsRecording) {
                // Detener grabación y lanzar procesamiento
                voiceIsRecording = false;
                clearInterval(voiceRecordInterval);
                const btn = document.getElementById('btnVoiceRecordToggle');
                const st = document.getElementById('voiceStatusText');
                if (st) {
                    st.textContent = '⏳ Transcribiendo y analizando...';
                    st.className = 'text-amber-300 font-bold animate-pulse';
                }
                if (btn) {
                    btn.disabled = true;
                    btn.className = 'w-full py-3 px-4 rounded-xl font-bold text-xs text-slate-300 bg-slate-800 border border-slate-700 flex items-center justify-center gap-2';
                    btn.innerHTML = '<span>⏳</span><span>Procesando audio con OpenAI...</span>';
                }
                if (voiceMediaRecorder && voiceMediaRecorder.state !== 'inactive') {
                    voiceMediaRecorder.stop();
                }
                return;
            }

            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                alert('Tu navegador no permite acceso directo al micrófono en este contexto (usa HTTPS).');
                return;
            }

            try {
                voiceAudioChunks = [];
                voiceMediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const mimeInfo = getSupportedAudioMimeInfo();
                voiceMediaRecorder = mimeInfo.mimeType
                    ? new MediaRecorder(voiceMediaStream, { mimeType: mimeInfo.mimeType })
                    : new MediaRecorder(voiceMediaStream);

                voiceMediaRecorder.ondataavailable = (ev) => {
                    if (ev.data && ev.data.size > 0) voiceAudioChunks.push(ev.data);
                };

                voiceMediaRecorder.onstop = async () => {
                    const actualMime = (voiceMediaRecorder && voiceMediaRecorder.mimeType) || mimeInfo.mimeType || 'audio/webm';
                    const ext = actualMime.includes('mp4') || actualMime.includes('m4a') || actualMime.includes('aac')
                        ? 'mp4'
                        : (actualMime.includes('ogg') ? 'ogg' : 'webm');
                    if (voiceMediaStream) {
                        try { voiceMediaStream.getTracks().forEach(t => t.stop()); } catch (e) {}
                        voiceMediaStream = null;
                    }
                    const audioBlob = new Blob(voiceAudioChunks, { type: actualMime });
                    voiceAudioChunks = [];
                    if (audioBlob.size < 250) {
                        resetVoiceRecordingUI('Audio demasiado corto');
                        return;
                    }
                    await processRecordedAudioWithOpenAI(audioBlob, ext);
                };

                voiceMediaRecorder.start();
                voiceIsRecording = true;
                voiceRecordStartTime = Date.now();

                const btn = document.getElementById('btnVoiceRecordToggle');
                const st = document.getElementById('voiceStatusText');
                if (st) {
                    st.textContent = '🔴 Grabando voz...';
                    st.className = 'text-rose-400 font-bold animate-pulse';
                }
                if (btn) {
                    btn.disabled = false;
                    btn.className = 'w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-rose-600 hover:bg-rose-500 shadow-lg transition-all flex items-center justify-center gap-2';
                    btn.innerHTML = '<span>⏹️</span><span>Detener y Analizar</span>';
                }

                voiceRecordInterval = setInterval(() => {
                    const secs = Math.floor((Date.now() - voiceRecordStartTime) / 1000);
                    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
                    const ss = String(secs % 60).padStart(2, '0');
                    const tm = document.getElementById('voiceRecordTimer');
                    if (tm) tm.textContent = `${mm}:${ss}`;
                }, 300);
            } catch (err) {
                stopVoiceStreamCleanup();
                resetVoiceRecordingUI('Error de micrófono');
                alert('No se pudo acceder al micrófono: ' + err.message);
            }
        }

        async function transcribeBlobOpenAI(audioBlob, ext, apiKey, modelName) {
            const fd = new FormData();
            fd.append('file', audioBlob, `dictado.${ext}`);
            fd.append('model', modelName);
            fd.append('language', 'es');
            const resp = await fetch('https://api.openai.com/v1/audio/transcriptions', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${apiKey}` },
                body: fd
            });
            if (!resp.ok) {
                const errTxt = await resp.text();
                throw new Error(`HTTP ${resp.status}: ${errTxt}`);
            }
            const data = await resp.json();
            return (data.text || '').trim();
        }

        async function processRecordedAudioWithOpenAI(audioBlob, ext) {
            const apiKey = (typeof getOpenAIApiKey === 'function') ? getOpenAIApiKey() : (localStorage.getItem('arch_openai_api_key') || '').trim();
            if (!apiKey) {
                resetVoiceRecordingUI('Falta clave API');
                return;
            }
            try {
                let transcript = '';
                try {
                    transcript = await transcribeBlobOpenAI(audioBlob, ext, apiKey, 'gpt-4o-mini-transcribe');
                } catch (e1) {
                    transcript = await transcribeBlobOpenAI(audioBlob, ext, apiKey, 'whisper-1');
                }
                document.getElementById('voiceTranscriptInput').value = transcript;
                if (!transcript) {
                    resetVoiceRecordingUI('No se detectó voz');
                    return;
                }
                await parseVoiceTranscriptWithOpenAI(transcript, apiKey);
            } catch (err) {
                resetVoiceRecordingUI('Error al transcribir');
                alert('Error en la transcripción de voz: ' + err.message);
            }
        }

        async function reprocessVoiceTranscriptText() {
            const text = (document.getElementById('voiceTranscriptInput').value || '').trim();
            if (!text) {
                alert('Escribe o dicta primero un texto para analizar.');
                return;
            }
            const apiKey = (typeof getOpenAIApiKey === 'function') ? getOpenAIApiKey() : (localStorage.getItem('arch_openai_api_key') || '').trim();
            if (!apiKey) {
                alert('Configura primero tu clave API de OpenAI en el panel de Permisos (🔐).');
                return;
            }
            const st = document.getElementById('voiceStatusText');
            if (st) {
                st.textContent = '⏳ Analizando texto...';
                st.className = 'text-amber-300 font-bold animate-pulse';
            }
            await parseVoiceTranscriptWithOpenAI(text, apiKey);
        }

        async function parseVoiceTranscriptWithOpenAI(transcript, apiKey) {
            if (!currentFloorId || selectedSpaceIndex === -1) return;
            const esp = floorsData[currentFloorId].espacios[selectedSpaceIndex];

            const catalogLines = Object.keys(CAT_EQUIP).map(cat => `- "${cat}": [${CAT_EQUIP[cat].map(i => `"${i}"`).join(', ')}]`).join('\n');

            const systemPrompt = `Eres un asistente técnico de inventario arquitectónico y equipamiento universitario/hospitalario en España.
Tu tarea es extraer de un dictado de voz en español los datos de un recinto y devolver EXCLUSIVAMENTE un objeto JSON válido con esta estructura:
{
  "uso": string | null,
  "nombre": string | null,
  "ocuReal": integer | null,
  "codReal": string | null,
  "codIt": string | null,
  "sigma": string | null,
  "bul": string | null,
  "equipamiento": [
    { "category": string, "item": string, "qty": integer, "mode": "set" | "add" }
  ]
}

REGLAS ESTRICTAS:
1. "uso": solo si el usuario indica explícitamente cambiar el tipo/uso del espacio; debe ser exactamente uno de: ${JSON.stringify(LISTA_USOS)}. Si no lo menciona, pon null.
2. "nombre", "ocuReal", "codReal", "codIt", "sigma", "bul": solo si se dictan explícitamente; si no, null.
3. "equipamiento": cada elemento DEBE usar una "category" exacta y un "item" exacto del catálogo permitido:
${catalogLines}
4. Desambiguación de elementos repetidos en varias categorías según el uso actual del espacio ("${esp.uso}"):
   - Si el uso es "Aula", "Aula Infantil" o "Aula Magna", los elementos IT ("WIFI", "Quodus", "Pantalla Táctil principal", "Toma Red", "RACK", "Cámaras", "Micrófonos", "Altavoces", "Ordenadores") van en "IT - Aulas".
   - Si el uso es "Clínicas", "Preclínicas", "Laboratorio" o "Laboratorio Investigación", los elementos IT ("WIFI", "Quodus", "Pantalla Táctil principal", "Toma Red") van en "IT - Lab. Clínicas", y equipamiento clínico/laboratorio ("Autoclaves", "Incubadoras", "Neveras", "Neveras -80º", "Vitrina Gases") en "Laboratorios", mientras "Sillón Odont." y "Puesto Simul." van en "Mobiliario".
   - Si el uso es "Despacho", "Departamento", "Secretaría" o "Tutoría", los IT ("WIFI", "Impresoras", "Escáneres", "Pantallas Aux.", "Portátiles / PC") van en "IT - Despachos".
   - Si el uso es "Circulaciones", los IT ("WIFI", "Impresoras", "RACK", "Tomas Red", "Video Wall") van en "IT - Pasillos" y "Cámara" en "Seguridad" salvo que indique eventos.
   - Si el uso es "Salón de Actos" o "Multiusos", los IT van en "IT - Salas Eventos".
   - Si el uso es "Instalaciones", los IT van en "IT - Cuartos Téc.".
   - No dupliques nunca un mismo elemento en varias categorías salvo que el usuario lo pida expresamente.
5. "mode": usa "add" si el usuario dice "añade", "suma", "pon X más"; usa "set" en el resto de casos ("hay 20 sillas", "veintitrés pupitres", "pon 2 pizarras").`;

            const userPrompt = `Espacio actual: Código="${esp.codigo}", Uso actual="${esp.uso}", Nombre actual="${esp.nombre || ''}", Aforo Real actual=${esp.ocuReal || 0}.
Transcripción del dictado: "${transcript}"`;

            try {
                const resp = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiKey}`
                    },
                    body: JSON.stringify({
                        model: 'gpt-4o-mini',
                        temperature: 0.1,
                        response_format: { type: 'json_object' },
                        messages: [
                            { role: 'system', content: systemPrompt },
                            { role: 'user', content: userPrompt }
                        ]
                    })
                });

                if (!resp.ok) {
                    const errTxt = await resp.text();
                    throw new Error(`HTTP ${resp.status}: ${errTxt}`);
                }

                const result = await resp.json();
                const rawJson = result.choices?.[0]?.message?.content || '{}';
                const parsed = JSON.parse(rawJson);

                voiceParsedProposal = buildValidatedVoiceProposal(esp, parsed);
                resetVoiceRecordingUI('✓ Análisis completado');
                renderVoiceParsedPreview(voiceParsedProposal);
            } catch (err) {
                resetVoiceRecordingUI('Error al analizar');
                alert('Error interpretando los datos con OpenAI: ' + err.message);
            }
        }

        function buildValidatedVoiceProposal(esp, parsed) {
            const items = [];

            if (parsed.uso && LISTA_USOS.includes(parsed.uso) && parsed.uso !== esp.uso) {
                items.push({ kind: 'field', field: 'uso', label: 'Uso', oldVal: esp.uso, newVal: parsed.uso, checked: true });
            }
            if (typeof parsed.nombre === 'string' && parsed.nombre.trim() !== '' && parsed.nombre.trim() !== (esp.nombre || '')) {
                items.push({ kind: 'field', field: 'nombre', label: 'Nombre', oldVal: esp.nombre || '(vacío)', newVal: parsed.nombre.trim(), checked: true });
            }
            if (parsed.ocuReal !== null && parsed.ocuReal !== undefined && !isNaN(parseInt(parsed.ocuReal, 10))) {
                const newOcu = Math.max(0, parseInt(parsed.ocuReal, 10));
                if (newOcu !== (esp.ocuReal || 0)) {
                    items.push({ kind: 'field', field: 'ocuReal', label: 'Aforo Real', oldVal: `${esp.ocuReal || 0}`, newVal: `${newOcu}`, rawNum: newOcu, checked: true });
                }
            }
            const codeFields = [
                { key: 'codReal', label: 'Cód. REAL' },
                { key: 'codIt', label: 'Cód. IT' },
                { key: 'sigma', label: 'SIGMA' },
                { key: 'bul', label: 'BULLET' }
            ];
            codeFields.forEach(cf => {
                if (typeof parsed[cf.key] === 'string' && parsed[cf.key].trim() !== '' && parsed[cf.key].trim() !== (esp[cf.key] || '')) {
                    items.push({ kind: 'field', field: cf.key, label: cf.label, oldVal: esp[cf.key] || '-', newVal: parsed[cf.key].trim(), checked: true });
                }
            });

            if (Array.isArray(parsed.equipamiento)) {
                parsed.equipamiento.forEach(eq => {
                    if (!eq || !eq.category || !eq.item) return;
                    const catList = CAT_EQUIP[eq.category];
                    if (!catList || !catList.includes(eq.item)) return;
                    const qty = parseInt(eq.qty, 10);
                    if (isNaN(qty) || qty < 0) return;

                    const fullKey = makeEquipKey(eq.category, eq.item);
                    const oldQty = esp.equipamiento[fullKey] || 0;
                    const mode = eq.mode === 'add' ? 'add' : 'set';
                    const finalQty = mode === 'add' ? (oldQty + qty) : qty;

                    items.push({
                        kind: 'equip',
                        fullKey,
                        category: eq.category,
                        item: eq.item,
                        oldQty,
                        finalQty,
                        mode,
                        checked: true
                    });
                });
            }

            return items;
        }

        function renderVoiceParsedPreview(proposal) {
            const box = document.getElementById('voiceParsedPreviewBox');
            const badge = document.getElementById('voiceDetectedCountBadge');
            const applyBtn = document.getElementById('btnApplyVoiceChanges');

            if (!proposal) {
                badge.textContent = '0 elementos';
                applyBtn.disabled = true;
                box.innerHTML = '<div class="text-center text-xs text-slate-500 py-6">Pulsa el micrófono y dicta lo que ves en el espacio.</div>';
                return;
            }

            badge.textContent = `${proposal.length} ${proposal.length === 1 ? 'cambio' : 'cambios'}`;
            if (proposal.length === 0) {
                applyBtn.disabled = true;
                box.innerHTML = '<div class="text-center text-xs text-amber-300/90 py-5">No se detectaron cambios nuevos respecto a los datos actuales del recinto.</div>';
                return;
            }

            applyBtn.disabled = false;
            box.innerHTML = proposal.map((item, idx) => {
                if (item.kind === 'field') {
                    return `
                        <label class="flex items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 cursor-pointer text-xs">
                            <div class="flex items-center gap-2 min-w-0">
                                <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="toggleVoiceProposalItem(${idx}, this.checked)" class="accent-sky-500 w-4 h-4 rounded shrink-0">
                                <span class="font-bold text-slate-200">${escapeHtml(item.label)}:</span>
                                <span class="text-slate-400 truncate">${escapeHtml(item.oldVal)}</span>
                                <span class="text-slate-500">→</span>
                                <span class="font-bold text-sky-300 truncate">${escapeHtml(item.newVal)}</span>
                            </div>
                        </label>`;
                } else {
                    const modeTag = item.mode === 'add' ? ' (+suma)' : '';
                    return `
                        <label class="flex items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 cursor-pointer text-xs">
                            <div class="flex items-center gap-2 min-w-0">
                                <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="toggleVoiceProposalItem(${idx}, this.checked)" class="accent-emerald-500 w-4 h-4 rounded shrink-0">
                                <div class="min-w-0">
                                    <div class="font-bold text-white truncate">${escapeHtml(item.item)} <span class="text-[10px] font-normal text-slate-400">(${escapeHtml(item.category)})</span></div>
                                    <div class="text-[10px] text-slate-400">${item.oldQty} uds. → <strong class="text-emerald-400">${item.finalQty} uds.</strong>${modeTag}</div>
                                </div>
                            </div>
                        </label>`;
                }
            }).join('');
        }

        function toggleVoiceProposalItem(idx, checked) {
            if (!voiceParsedProposal || !voiceParsedProposal[idx]) return;
            voiceParsedProposal[idx].checked = checked;
            const anyChecked = voiceParsedProposal.some(x => x.checked);
            document.getElementById('btnApplyVoiceChanges').disabled = !anyChecked;
        }

        function applyVoiceParsedChanges() {
            if (!currentFloorId || selectedSpaceIndex === -1 || !voiceParsedProposal) return;
            const selected = voiceParsedProposal.filter(x => x.checked);
            if (selected.length === 0) return;

            saveState(true);
            const esp = floorsData[currentFloorId].espacios[selectedSpaceIndex];
            let usoChanged = false;
            let lastCat = null;

            selected.forEach(item => {
                if (item.kind === 'field') {
                    if (item.field === 'ocuReal') {
                        esp.ocuReal = item.rawNum;
                    } else {
                        esp[item.field] = item.newVal;
                        if (item.field === 'uso') usoChanged = true;
                    }
                } else if (item.kind === 'equip') {
                    if (item.finalQty > 0) {
                        esp.equipamiento[item.fullKey] = item.finalQty;
                        equipSortSnapshot.activeKeys.add(item.fullKey);
                    } else {
                        delete esp.equipamiento[item.fullKey];
                    }
                    lastCat = item.category;
                }
            });

            if (lastCat && CAT_EQUIP[lastCat]) {
                activeEquipFilter = lastCat;
            }

            scheduleAutosave();
            closeVoiceDictationModal();
            renderSidebar();
            if (usoChanged) redrawAll();
            showToast(`✓ ${selected.length} dato(s) aplicados por voz en ${esp.codigo}`);
        }
