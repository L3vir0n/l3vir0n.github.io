/*
  Fetches Roblox game info straight from the browser (no worker needed).
  Roblox's own APIs block browser requests (CORS), RoProxy allows them.

  Needs: window.portfolio.roblox = [{ placeId, roles, link }]
  Gives: loadRobloxCards(entries) -> { items (ranked by visits), failed (count with no data) }
*/
const RBX = {
  universe: (id) => `https://apis.roproxy.com/universes/v1/places/${id}/universe`,
  games: (ids) => `https://games.roproxy.com/v1/games?universeIds=${ids.join(",")}`,
  icons: (ids) =>
    `https://thumbnails.roproxy.com/v1/games/icons?universeIds=${ids.join(",")}&size=512x512&format=Png&isCircular=false`,
  cacheKey: "rbx_games_v1",
  universeKey: "rbx_universes_v1",
  maxAge: 24 * 60 * 60 * 1000, // refresh once a day
};

function rbxRead(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function rbxWrite(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full/blocked */ }
}

async function rbxFetchJson(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error("API returned " + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// run fn over items, a few at a time (keeps us under rate limits)
async function rbxPool(items, limit, fn) {
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) await fn(items[next++]);
  });
  await Promise.all(workers);
}

function rbxChunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

// returns { placeId: { placeId, universeId, name, visits, imageUrl } } for what succeeded
async function rbxRefresh(placeIds) {
  // 1. place id -> universe id (never changes, so it's cached forever)
  const universes = rbxRead(RBX.universeKey) || {};
  const missing = placeIds.filter((id) => !universes[id]);
  await rbxPool(missing, 5, async (id) => {
    try {
      const d = await rbxFetchJson(RBX.universe(id));
      if (d.universeId) universes[id] = d.universeId;
    } catch (e) { console.warn("universe lookup failed", id, e); }
  });
  rbxWrite(RBX.universeKey, universes);

  // 2. name + visits + icon, many games per request
  const byUniverse = {};
  const universeIds = [...new Set(placeIds.map((id) => universes[id]).filter(Boolean))];
  for (const group of rbxChunk(universeIds, 50)) {
    try {
      const [g, i] = await Promise.all([rbxFetchJson(RBX.games(group)), rbxFetchJson(RBX.icons(group))]);
      const icons = {};
      (i.data || []).forEach((x) => { icons[x.targetId] = x.imageUrl; });
      (g.data || []).forEach((x) => {
        byUniverse[x.id] = { name: x.name, visits: x.visits, imageUrl: icons[x.id] || "" };
      });
    } catch (e) { console.warn("game details failed", e); }
  }

  const result = {};
  placeIds.forEach((id) => {
    const info = byUniverse[universes[id]];
    if (info && typeof info.name === "string" && info.name.trim() && Number.isFinite(info.visits)) {
      result[id] = { placeId: id, universeId: universes[id], ...info };
    }
  });
  return result;
}

async function loadRobloxCards(entries) {
  const placeIds = entries.map((e) => String(e.placeId));
  const cache = rbxRead(RBX.cacheKey) || { updatedAt: 0, games: {} };
  const complete = placeIds.every((id) => cache.games[id]);

  let games = cache.games;
  if (!complete || Date.now() - cache.updatedAt > RBX.maxAge) {
    const fresh = await rbxRefresh(placeIds);
    games = { ...cache.games, ...fresh }; // keep old data for anything that failed
    if (Object.keys(fresh).length) rbxWrite(RBX.cacheKey, { updatedAt: Date.now(), games });
  }

  const items = entries.map((e) => {
    const g = games[String(e.placeId)];
    return {
      name: g ? g.name : "Unavailable",
      image: g ? g.imageUrl : "",
      visits: g ? g.visits : null,
      roles: e.roles || [],
      link: e.link || "https://www.roblox.com/games/" + e.placeId,
    };
  });

  // most visits first, unavailable ones last
  items.sort((a, b) => (b.visits ?? -1) - (a.visits ?? -1));

  // how many games have no data at all (fetch failed and nothing cached)
  const failed = placeIds.filter((id) => !games[id]).length;
  return { items, failed };
}
