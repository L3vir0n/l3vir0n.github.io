/*
  Fetches Discord server info straight from the browser using an invite link.
  GET https://discord.com/api/v10/invites/{code}?with_counts=true  (no login/bot needed)

  Needs: portfolio.discord = [{ invite, roles }]
  Gives: loadDiscordCards(entries) -> { items (ranked by members), failed (count with no data) }
*/
const DC = {
  api: (code) => `https://discord.com/api/v10/invites/${encodeURIComponent(code)}?with_counts=true`,
  icon: (guildId, hash) => `https://cdn.discordapp.com/icons/${guildId}/${hash}.png?size=512`,
  cacheKey: "dc_invites_v1",
  maxAge: 24 * 60 * 60 * 1000, // refresh once a day
};

const dcMembersFormat = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

// accepts "https://discord.gg/abc", "discord.gg/abc", "discord.com/invite/abc" or just "abc"
function dcCode(input) {
  return String(input)
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?(discord\.gg|discord(app)?\.com\/invite)\//i, "")
    .split(/[/?#]/)[0];
}

function dcRead() {
  try { return JSON.parse(localStorage.getItem(DC.cacheKey)) || {}; } catch { return {}; }
}
function dcWrite(cache) {
  try { localStorage.setItem(DC.cacheKey, JSON.stringify(cache)); } catch { /* storage full/blocked */ }
}

async function dcFetchInvite(code) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(DC.api(code), { signal: ctrl.signal });
    if (!res.ok) throw new Error("Discord returned " + res.status);
    const d = await res.json();
    if (!d.guild || !d.guild.name) throw new Error("No server in invite");
    return {
      name: d.guild.name,
      image: d.guild.icon ? DC.icon(d.guild.id, d.guild.icon) : "",
      members: Number.isFinite(d.approximate_member_count) ? d.approximate_member_count : null,
      updatedAt: Date.now(),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function loadDiscordCards(entries) {
  const cache = dcRead();
  const codes = [...new Set(entries.filter((e) => e.invite).map((e) => dcCode(e.invite)))];
  const stale = codes.filter((c) => !cache[c] || Date.now() - cache[c].updatedAt > DC.maxAge);

  let changed = false;
  await Promise.all(stale.map(async (code) => {
    try {
      cache[code] = await dcFetchInvite(code);
      changed = true;
    } catch (e) {
      console.warn("discord invite failed", code, e); // keep any older cached data
    }
  }));
  if (changed) dcWrite(cache);

  const items = entries.map((e) => {
    if (!e.invite) return e; // manual card (name/image/link written by hand)
    const code = dcCode(e.invite);
    const info = cache[code];
    return {
      name: info ? info.name : code,
      image: info ? info.image : "",
      stat: info && info.members !== null ? dcMembersFormat.format(info.members) + " members" : "",
      roles: e.roles || [],
      link: e.link || "https://discord.gg/" + code,
      members: info && info.members !== null ? info.members : null,
    };
  });

  // most members first, servers with no data last
  items.sort((a, b) => (b.members ?? -1) - (a.members ?? -1));

  // how many invites have no data at all (fetch failed and nothing cached)
  const failed = entries.filter((e) => e.invite && !cache[dcCode(e.invite)]).length;
  return { items, failed };
}
