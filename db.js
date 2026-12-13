// Base local (IndexedDB). vers: versiones locales de cada pieza (id = clave#n). trab: los últimos trabajos.
const DB = {
  _d: null,
  open(){
    return this._d ||= new Promise((ok, no) => {
      const r = indexedDB.open('olenka', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('vers', { keyPath: 'id' }); r.result.createObjectStore('trab', { keyPath: 'id' }); };
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
    });
  },
  async _t(s, m, f){
    const d = await this.open();
    return new Promise((ok, no) => { const t = d.transaction(s, m), q = f(t.objectStore(s)); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); });
  },
  get: (s, id) => DB._t(s, 'readonly', o => o.get(id)),
  all: s => DB._t(s, 'readonly', o => o.getAll()),
  put: (s, v) => DB._t(s, 'readwrite', o => o.put(v)),
  del: (s, id) => DB._t(s, 'readwrite', o => o.delete(id)),
  ver: (k, n) => DB.get('vers', k + '#' + n),
  guardarVer: (k, n, texto) => DB.put('vers', { id: k + '#' + n, k, n, texto, t: Date.now() }),
  // siguiente número libre (2 o más): nunca pisa una versión existente
  async sig(k){ const n = (await DB.all('vers')).filter(v => v.k === k).map(v => v.n); return n.length ? Math.max(1, ...n) + 1 : 2; },
  async exportar(){ return JSON.stringify({ app: 'olenka', v: 1, vers: await DB.all('vers'), trab: await DB.all('trab') }); },
  async importar(s){ const o = JSON.parse(s); for (const v of o.vers || []) await DB.put('vers', v); for (const t of o.trab || []) await DB.put('trab', t); }
};
