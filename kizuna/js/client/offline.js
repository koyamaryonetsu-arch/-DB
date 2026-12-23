

import { GameWorld } from '../shared/world/world.js?v=bcf5f347c9f8';
import { pruneEntries } from '../shared/world/sync.js?v=bcf5f347c9f8';
import { openCloud, adoptCloud } from './cloudsave.js?v=bcf5f347c9f8';

const KEY = 'kizuna_offline_save_v1';
const SYNC_KEY = 'kizuna_sync_v1';


export function localSyncStore(backend, max = 5) {
const ls = () => backend || globalThis.localStorage;
let all = null;
const load = () => {
if (all) return all;
try {
all = JSON.parse(ls().getItem(SYNC_KEY) || '{}');
} catch {
all = {};
}
if (!all || typeof all !== 'object' || Array.isArray(all)) all = {};
return all;
};
return {
entries(id) {
const l = load()[id];
return Array.isArray(l) ? l : [];
},
add(id, entry) {
const a = load();
a[id] = pruneEntries([entry, ...this.entries(id)], max);
try {
ls().setItem(SYNC_KEY, JSON.stringify(a));
} catch {

for (const k of Object.keys(a)) a[k] = a[k].slice(0, 2);
try {
ls().setItem(SYNC_KEY, JSON.stringify(a));
} catch { /* */ }
}
},
};
}


function sig(c) {
const { savedAt, pos, ...rest } = c;
const noPos = JSON.stringify(rest);
return { noPos, full: noPos + JSON.stringify(pos || null) };
}



export function makeOfflineStorage(backend) {
const ls = () => backend || globalThis.localStorage;
return {
ok: true,
cloud: null,
seen: new Map(),
boardSeen: '',
load() {
try {
const s = ls().getItem(KEY);
return s ? JSON.parse(s) : {};
} catch {
this.ok = false;
return {};
}
},
write(data) {
try {
ls().setItem(KEY, JSON.stringify(data));
this.ok = true;
} catch {
this.ok = false;
}
},

prime(data) {
this.seen = new Map(Object.values(data.characters || {}).map((c) => [c.id, sig(c)]));
this.boardSeen = JSON.stringify(data.board || []);
},
save(data, opts) {
const now = Date.now();

const changes = [];
for (const c of Object.values(data.characters || {})) {
const s = sig(c);
const prev = this.seen.get(c.id);
if (prev && prev.full === s.full) continue;
changes.push({ id: c.id, posOnly: !!prev && prev.noPos === s.noPos });
c.savedAt = now;
this.seen.set(c.id, s);
}

const gone = [...this.seen.keys()].filter((id) => !data.characters?.[id]);
if (gone.length) {
data.deleted = data.deleted || {};
for (const id of gone) {
this.seen.delete(id);
data.deleted[id] = now;
}
}
const board = JSON.stringify(data.board || []);
const boardChanged = board !== this.boardSeen;
this.boardSeen = board;
this.write(data);
this.cloud?.noteChanges({ changes, gone, boardChanged, urgent: !!opts?.urgent });
},
exportText() {
try {
return ls().getItem(KEY) || '';
} catch {
return '';
}
},
};
}

export const offlineStorage = makeOfflineStorage();




export function cloudStatus(claude = globalThis.window?.claude) {
const listeners = new Set();
return {
state: 'loading',
inViewer: !!claude,
onChange(fn) {
listeners.add(fn);
return () => listeners.delete(fn);
},
set(s) {
if (this.state === s) return;
this.state = s;
for (const fn of listeners) {
try {
fn(s);
} catch { /* */ }
}
},
};
}


export async function attachCloud(world, storage, status, claude) {
try {
const cloud = await openCloud(claude, { onWait: () => status.set('asking') });
if (!cloud) {
status.set('off');
return null;
}
let remote;
try {
remote = await cloud.load();
} catch {
status.set('off');
return null;
}
adoptCloud(world, remote);
storage.prime(world.data);
storage.write(world.data);
cloud.source = () => world.data;
cloud.prime(world.data);
storage.cloud = cloud;
cloud.onChange((s) => status.set(s));
status.cloud = cloud;
status.set(cloud.state);
return cloud;
} catch (e) {

console.error('cloud save', e);
status.set('off');
return null;
}
}

export function startOffline(deliver) {
const world = new GameWorld({ storage: offlineStorage, syncStore: localSyncStore(), offline: true, familyName: 'このブラウザ', talkWait: true }); // 第105回: talkWait … 戦いの 会話を 読み終わるまで 待つ
offlineStorage.prime(world.data);
const status = cloudStatus();


const ready = attachCloud(world, offlineStorage, status, globalThis.window?.claude);

if (!status.inViewer) {
try {
navigator.storage?.persist?.().catch(() => {});
} catch { /* */ }
}
const conn = {
send: (msg) => {
const copy = JSON.parse(JSON.stringify(msg));
queueMicrotask(() => deliver(copy));
},
};
const session = world.connect(conn);
let last = performance.now();
setInterval(() => {
const now = performance.now();
const dt = Math.max(0, Math.min(200, now - last));
last = now;
try {
world.tick(dt);
} catch (e) {
console.error(e);
}
}, 50);

const flush = () => {
world.markDirty();
world.saveNow();
offlineStorage.cloud?.flush(true);
};
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
return {
world,
ready,
cloud: status,
send(msg) {
const copy = JSON.parse(JSON.stringify(msg));
ready.then(() => world.handle(session, copy));
},
storage: offlineStorage,
};
}
