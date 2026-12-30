// Study guide reader: downloads data/<subject>.enc, decrypts it in the browser, renders pages with pdf.js.
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
const docs = {};

function idb(mode, fn) {
  return new Promise((res, rej) => {
    const open = indexedDB.open('cpa', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('keys');
    open.onerror = () => rej(open.error);
    open.onsuccess = () => {
      const req = fn(open.result.transaction('keys', mode).objectStore('keys'));
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    };
  });
}

// File layout: "CPA1" | salt (16) | iv (12) | AES-GCM ciphertext
async function unlock(id, passphrase, remember) {
  const r = await fetch('data/' + id + '.enc');
  if (!r.ok) throw new Error('missing');
  const buf = new Uint8Array(await r.arrayBuffer());
  const salt = buf.slice(4, 20), iv = buf.slice(20, 32), data = buf.slice(32);
  let key;
  if (passphrase) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  } else {
    key = await idb('readonly', s => s.get(id));
    if (!key) throw new Error('locked');
  }
  let pdf;
  try { pdf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data); }
  catch { throw new Error(passphrase ? 'wrong' : 'locked'); }
  if (passphrase && remember) await idb('readwrite', s => s.put(key, id));
  const lib = await import(PDFJS + 'pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
  docs[id] = await lib.getDocument({ data: pdf }).promise;
}

function forgetKeys() { return idb('readwrite', s => s.clear()); }

let renderTask;
async function renderPage(id, n, box, zoom) {
  renderTask?.cancel();
  const page = await docs[id].getPage(n);
  const width = box.clientWidth * zoom;
  const vp = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement('canvas');
  canvas.width = vp.width * ratio;
  canvas.height = vp.height * ratio;
  canvas.style.width = zoom * 100 + '%';
  renderTask = page.render({ canvasContext: canvas.getContext('2d'), viewport: vp, transform: [ratio, 0, 0, ratio, 0, 0] });
  try { await renderTask.promise; box.replaceChildren(canvas); } catch {}
}
