// Gives the menu of today and the days after it: from the page of the school, whose address the user
// has copied from the browser, or from what the user has written for each weekday.
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const AHEAD = 10;

export async function load({ settings, now }) {
  const today = new Date(now);
  const dates = Array.from({ length: AHEAD }, (_, n) => iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + n)));
  const found = settings.from === "own" ? own(settings, dates) : await asked(settings.page.trim(), dates);
  return { days: dates.map((date) => ({ date, mains: [], sides: [], note: null, ...found.get(date) }))
    .filter(({ mains, note }) => mains.length || note) };
}

function own(settings, dates) {
  const found = new Map();
  for (const date of dates) {
    const [main, ...sides] = list((settings[DAYS[weekday(date)]] ?? "").split(/[,;]/));
    if (main) found.set(date, { mains: [main], sides });
  }
  if (!found.size) throw new Error("write what there is on at least one weekday in the settings");
  return found;
}

function asked(page, dates) {
  const nutrislice = /^(?:https?:\/\/)?([a-z0-9-]+)\.nutrislice\.com\/menu\/([\w-]+)(?:\/([\w-]+))?/i.exec(page);
  if (nutrislice) return fromNutrislice(nutrislice, dates);
  if (/^(?:https?:\/\/)?menus\.healthepro\.com\//i.test(page)) return fromHealthEPro(page, dates);
  throw new Error(page
    ? "this is no menu page of a school at nutrislice.com or menus.healthepro.com"
    : "copy the address of the menu page of your school into the settings");
}

async function fromNutrislice([, district, school, meal = "lunch"], dates) {
  const found = new Map();
  const week = async (date) => {
    const path = `school/${school}/menu-type/${meal}/${date.replaceAll("-", "/")}/`;
    const answer = await fetch(`https://${district.toLowerCase()}.api.nutrislice.com/menu/api/weeks/${path}?format=json`);
    if (answer.status === 404) throw new Error("Nutrislice does not know this page; open the menu for lunch there and copy its address");
    if (!answer.ok) throw new Error(`Nutrislice answered ${answer.status}`);
    for (const { date, menu_items: items } of (await answer.json()).days) {
      if (dates.includes(date)) found.set(date, nutrisliceDay(items));
    }
  };
  // One answer is a whole week, which can be large: the next one only if this one ends too soon.
  await week(dates[0]);
  const later = [...found].filter(([date, { mains, note }]) => date > dates[0] && (mains.length || note));
  if (later.length < 2) await week(dates[7]);
  return found;
}

function nutrisliceDay(items) {
  const foods = items.filter(({ food }) => food?.name).map(({ food }) => ({ ...food, name: readable(food.name) }));
  const of = (...kinds) => list(foods.filter((food) => kinds.includes(food.food_category)).map((food) => food.name));
  const mains = forAllFirst(of("entree"));
  // Some schools give no kinds: then the page shows the first ones.
  if (!mains.length) return { mains: forAllFirst(list(foods.map((food) => food.name))).slice(0, 4), sides: [], note: foods.length ? null : text(items) };
  return { mains, sides: of("vegetable", "fruit", "grain").filter((name) => !mains.includes(name)), note: null };
}

// What stands there instead of a menu, such as "No school".
function text(items) {
  return list(items.filter((item) => !item.is_section_title).map((item) => item.text ?? "")).map(parts)[0] ?? null;
}

async function fromHealthEPro(page, dates) {
  const id = (name) => new RegExp(`/${name}/(\\d+)`).exec(page)?.[1];
  const [organization, site, chosen] = [id("organizations"), id("sites"), id("menus")];
  if (!organization || (!site && !chosen)) throw new Error("open the menu of your school at menus.healthepro.com and copy its address");
  const ask = async (path) => {
    const answer = await fetch(`https://menus.healthepro.com/api/organizations/${organization}/${path}`);
    if (answer.status === 404) throw new Error("Health-e Pro does not know this page; open the menu of your school there and copy its address");
    if (!answer.ok) throw new Error(`Health-e Pro answered ${answer.status}`);
    return (await answer.json()).data;
  };

  // A school can get a new menu with a new number each year: then the one for the same meal counts.
  let menu = chosen;
  const months = [...new Set(dates.map((date) => date.slice(0, 7)))];
  if (site) {
    const menus = await ask(`sites/${site}/menus`);
    const old = menus.find((its) => String(its.id) === chosen);
    const meal = old?.meal_type_id ?? 2; // lunch
    const now = menus.filter((its) => its.published_months?.some((month) => months.includes(month.slice(0, 7))));
    menu = (now.find((its) => its === old) ?? now.find((its) => its.meal_type_id === meal) ?? old)?.id ?? chosen;
    if (!menu) throw new Error("Health-e Pro has no menu for lunch for this school now");
  }

  const found = new Map();
  // The next month may not be there yet.
  const answers = await Promise.allSettled(months.map((month) => {
    const [year, number] = month.split("-");
    return ask(`menus/${menu}/year/${year}/month/${Number(number)}/date_overwrites`);
  }));
  if (answers.every(({ status }) => status === "rejected")) throw answers[0].reason;
  for (const { value = [] } of answers) {
    for (const { day, setting } of value) if (dates.includes(day)) found.set(day, healthEProDay(JSON.parse(setting)));
  }
  return found;
}

function healthEProDay({ current_display: items, days_off: off }) {
  const groups = [];
  for (const { type, name } of items ?? []) {
    if (type === "category") groups.push({ name, foods: [] });
    else if (type === "recipe") {
      if (!groups.length) groups.push({ name: "", foods: [] });
      groups.at(-1).foods.push(readable(name ?? ""));
    }
  }
  const first = groups.find(({ name, foods }) => foods.length && /entr|main/i.test(name)) ?? groups.find(({ foods }) => foods.length);
  const others = groups.filter((group) => group !== first && !/milk|drink|beverage|condiment|sauce/i.test(group.name));
  return {
    mains: forAllFirst(list(first?.foods ?? [])),
    sides: list(others.flatMap(({ foods }) => foods)),
    note: off?.description?.trim() ? parts(off.description) : null,
  };
}

// The kitchens write for themselves: "Lunch Pack (Gr 3-5 Only)", "Corn Dog w/ Mustard", "Fresh Fruit Variety".
function readable(name) {
  const hard = "\u00a0";
  return name.replace(/\s+/g, " ")
    .replace(/\(\s*(?:gr|grades?)\b\.?\s*(\w+)(?:\s*[-–]\s*(\w+))?(?:\s+only)?\s*\)/i, (_, from, to) =>
      (to ? ["(grades", from, "to", `${to})`] : ["(grade", `${from})`]).join(hard))
    .replace(/\bw\/\s*/gi, "with ")
    .replace(/\s+variety\s*$/i, "");
}

// The dish in large letters is one for everybody, if there is one.
function forAllFirst(mains) {
  const isForSome = (name) => name.includes("(grade");
  return [...mains.filter((name) => !isForSome(name)), ...mains.filter(isForSome)];
}

// "Winter Break/No Classes" in two parts: the first stands in large letters, the other one below it.
function parts(note) {
  return list(note.split(/\s*(?:[/,;:]|\s[-–—]\s)\s*(?=no\b)/i));
}

// Without what is empty or stands there twice, and without more than a page can show.
function list(names) {
  return [...new Set(names.map((name) => name.replace(/[^\S\u00a0]+/g, " ").trim()).filter(Boolean))].slice(0, 8);
}

function iso(date) {
  const two = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function weekday(date) {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}
