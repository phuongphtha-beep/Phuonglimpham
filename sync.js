// Progress storage (this device) and optional sync through a private GitHub Gist.
const KEY = 'cpa.state', TOKEN = 'cpa.token', GIST = 'cpa.gist', FILE = 'cpa-study-progress.json';
const blank = () => ({ read: {}, cards: {}, quiz: {}, att: [], days: {}, notes: {}, custom: {}, exam: {} });
let state = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}'));
let device = localStorage.getItem('cpa.dev');
if (!device) { device = Math.random().toString(36).slice(2, 8); localStorage.setItem('cpa.dev', device); }

// Every map value is an array whose last item is its timestamp: newest wins.
function merge(a, b) {
  const out = Object.assign(blank(), a);
  for (const k of ['read', 'cards', 'quiz', 'notes', 'custom', 'exam']) {
    out[k] = { ...a[k] };
    for (const [id, v] of Object.entries(b[k] || {}))
      if (!out[k][id] || v[v.length - 1] > out[k][id][out[k][id].length - 1]) out[k][id] = v;
  }
  const seen = new Map([...(a.att || []), ...(b.att || [])].map(x => [x.id, x]));
  out.att = [...seen.values()].sort((x, y) => x.t - y.t).slice(-300);
  out.days = { ...a.days };
  for (const [d, per] of Object.entries(b.days || {})) {
    out.days[d] = { ...out.days[d] };
    for (const [dev, xp] of Object.entries(per)) out.days[d][dev] = Math.max(out.days[d][dev] || 0, xp);
  }
  return out;
}

function persist() { localStorage.setItem(KEY, JSON.stringify(state)); }
let timer;
function save() {
  persist();
  clearTimeout(timer);
  timer = setTimeout(() => sync(), 4000);
}

async function gh(path, method = 'GET', body) {
  const r = await fetch('https://api.github.com' + path, {
    method, cache: 'no-store',
    headers: { Authorization: 'Bearer ' + localStorage.getItem(TOKEN), Accept: 'application/vnd.github+json' },
    body: body && JSON.stringify(body)
  });
  if (!r.ok) throw new Error('GitHub ' + r.status);
  return r.json();
}

let syncing = false;
window.syncStatus = '';
async function sync() {
  if (!localStorage.getItem(TOKEN) || syncing) return;
  syncing = true;
  try {
    let id = localStorage.getItem(GIST);
    if (!id) {
      const list = await gh('/gists?per_page=100');
      id = list.find(g => g.files[FILE])?.id;
    }
    let changed = false;
    if (id) {
      const f = (await gh('/gists/' + id)).files[FILE];
      if (f) {
        const text = f.truncated ? await (await fetch(f.raw_url)).text() : f.content;
        const before = JSON.stringify(state);
        state = merge(state, JSON.parse(text));
        changed = before !== JSON.stringify(state);
        persist();
      }
    }
    const files = { [FILE]: { content: JSON.stringify(state) } };
    const res = id ? await gh('/gists/' + id, 'PATCH', { files })
      : await gh('/gists', 'POST', { description: 'CPA Study Hub progress', public: false, files });
    localStorage.setItem(GIST, res.id);
    window.syncStatus = '✓ ' + new Date().toLocaleTimeString();
    if (changed) window.dispatchEvent(new Event('synced'));
  } catch (e) {
    window.syncStatus = '⚠ ' + e.message;
  } finally {
    syncing = false;
    window.dispatchEvent(new Event('syncstatus'));
  }
}
document.addEventListener('visibilitychange', () => sync());
