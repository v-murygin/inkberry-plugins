// The nodes, machines and storages of a Proxmox VE, all from one list. A token with the role PVEAuditor is enough.
export async function load({ settings }) {
  const token = settings.token.trim();
  if (!/^[^@!\s]+@[^@!\s]+![^@!\s]+$/.test(token)) throw new Error("Enter the whole token ID, such as inkberry@pve!panel");
  const answer = await fetch(new URL("/api2/json/cluster/resources", settings.address), {
    headers: { authorization: `PVEAPIToken=${token}=${settings.secret.trim()}` },
  });
  if (answer.status === 401) throw new Error("Proxmox refused the token: look at its ID, its secret and when it expires");
  if (answer.status === 404) throw new Error("There is no Proxmox VE at this address");
  if (!answer.ok) throw new Error(`Proxmox answered ${answer.status}`);
  const all = (await answer.json().catch(() => null))?.data;
  if (!Array.isArray(all)) throw new Error("There is no Proxmox VE at this address");

  const nodes = all.filter(({ type }) => type === "node");
  const online = nodes.filter(({ status }) => status === "online");
  // Every token sees the names of the nodes, but only one with rights sees more.
  if (online.length && !online.some(({ maxmem }) => maxmem)) throw new Error("The token may not see anything: give its user the role PVEAuditor for the path /");

  const machines = all.filter(({ type, template }) => (type === "qemu" || type === "lxc") && !template);
  const running = machines.filter(({ status }) => status === "running").length;
  const stopped = machines.filter(({ status }) => status !== "running").map(({ name, vmid }) => name || String(vmid));

  // Memory in steps of five: it trembles, and each change would draw the panel again.
  const memory = fullest(online.map(({ node, mem, maxmem }) => ({ kind: "memory", name: node, share: 5 * Math.round((20 * mem) / maxmem) })));
  const seen = new Set();
  const storage = fullest(all.filter((one) => {
    if (one.type !== "storage" || !one.maxdisk || (one.shared && seen.has(one.storage))) return false;
    seen.add(one.storage);
    return true;
  }).map(({ storage: name, node, shared, disk, maxdisk }) => ({
    kind: "storage",
    name: shared || nodes.length === 1 ? name : `${name} ${node}`,
    share: Math.round((100 * disk) / maxdisk),
  })));

  return {
    nodes: nodes.length,
    offline: nodes.filter(({ status }) => status !== "online").map(({ node }) => node).sort(),
    running,
    total: machines.length,
    stopped: stopped.sort().slice(0, 30),
    // The fullest of each kind first, then whatever is fullest.
    bars: [...memory.slice(0, 1), ...storage.slice(0, 1), ...fullest([...memory.slice(1), ...storage.slice(1)])].slice(0, 12),
  };
}

function fullest(list) {
  return list.filter(({ share }) => Number.isFinite(share)).sort((a, b) => b.share - a.share || (a.name < b.name ? -1 : 1));
}
