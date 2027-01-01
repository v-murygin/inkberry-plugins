// Power in watts and energy in watt hours. `grid` is above 0 for what is bought, and the power of the battery for what it gives.
export async function load({ settings }) {
  return settings.maker === "solaredge" ? solaredge(settings) : fronius(settings);
}

async function fronius({ address }) {
  if (!address) throw new Error("enter the address of the Fronius inverter");
  const answer = await fetch(new URL("/solar_api/v1/GetPowerFlowRealtimeData.fcgi", address));
  if (answer.status === 404) throw new Error("There is no Solar API at this address: switch it on in the pages of the inverter, under Communication");
  if (!answer.ok) throw new Error(`the inverter answered ${answer.status}`);
  const { Head, Body } = await answer.json().catch(() => ({}));
  if (!Head) throw new Error("There is no Fronius inverter at this address");
  if (Head.Status.Code !== 0) throw new Error(`the inverter says: ${Head.Status.Reason || Head.Status.Code}`);

  const site = Body.Data.Site;
  // Inverters without a battery can report an empty one that is "disabled".
  const battery = Object.values(Body.Data.Inverters ?? {})
    .find((its) => typeof its.SOC === "number" && its.Battery_Mode !== "disabled");
  return {
    // Nothing at night, when the inverter sleeps.
    power: Math.max(0, Math.round(site.P_PV ?? 0)),
    today: whole(site.E_Day),
    home: whole(site.P_Load === null ? null : Math.max(0, -site.P_Load)),
    grid: whole(site.P_Grid),
    battery: battery ? { level: Math.round(battery.SOC), power: whole(site.P_Akku) ?? 0 } : null,
  };
}

async function solaredge({ key, site }) {
  if (!key) throw new Error("enter the API key of SolarEdge");
  const id = site.trim() || (await ask("/sites/list?size=1", key)).sites?.site?.[0]?.id;
  if (!id) throw new Error("this API key has no site at SolarEdge");
  const [{ overview }, flow] = await Promise.all([
    ask(`/site/${encodeURIComponent(id)}/overview`, key),
    ask(`/site/${encodeURIComponent(id)}/currentPowerFlow`, key),
  ]);

  // Without a meter there is only what the panels make.
  const { unit, connections = [], PV, LOAD, GRID, STORAGE } = flow.siteCurrentPowerFlow ?? {};
  const watts = (part) => Math.round((part?.currentPower ?? 0) * (/^kw$/i.test(unit) ? 1000 : 1));
  const goes = (way, name) => connections.some((its) => its[way]?.toUpperCase() === name);
  const signed = (part, name) => watts(part) * (goes("from", name) ? 1 : goes("to", name) ? -1 : 0);
  return {
    power: PV ? watts(PV) : whole(overview.currentPower?.power) ?? 0,
    today: whole(overview.lastDayData?.energy),
    home: LOAD ? watts(LOAD) : null,
    grid: GRID ? signed(GRID, "GRID") : null,
    battery: STORAGE ? { level: whole(STORAGE.chargeLevel), power: signed(STORAGE, "STORAGE") } : null,
  };
}

async function ask(path, key) {
  const address = new URL(path, "https://monitoringapi.solaredge.com");
  address.searchParams.set("api_key", key);
  const answer = await fetch(address);
  if (answer.status === 401) throw new Error("SolarEdge does not know this API key");
  if (answer.status === 403) throw new Error("this API key may not read this site of SolarEdge");
  if (answer.status === 429) throw new Error("SolarEdge has had too many questions today, it allows 300");
  if (!answer.ok) throw new Error(`SolarEdge answered ${answer.status}`);
  return answer.json();
}

const whole = (number) => (typeof number === "number" ? Math.round(number) : null);
