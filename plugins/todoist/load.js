// Asks Todoist for the open tasks of a filter. It only reads.
const MOST = 100;

export async function load({ settings }) {
  const address = new URL("https://api.todoist.com/api/v1/tasks/filter");
  address.searchParams.set("query", settings.filter.trim() || "today | overdue");
  address.searchParams.set("limit", MOST);
  const answer = await fetch(address, { headers: { authorization: `Bearer ${settings.token.trim()}` } });
  if (answer.status === 400) throw new Error("Todoist does not understand the filter");
  if (answer.status === 401 || answer.status === 403) throw new Error("Todoist refused the API token");
  if (!answer.ok) throw new Error(`Todoist answered ${answer.status}`);

  const { results, next_cursor: next } = await answer.json();
  const tasks = results.map(read).sort(order);
  return {
    count: tasks.length,
    more: Boolean(next),
    tasks: tasks.slice(0, 12).map(({ title, day, time }) => ({ title, day, time })),
  };
}

// `day` like 2026-12-30, and `time` only if the task has one.
function read({ content, due, priority, child_order: place }) {
  const title = plain(content);
  if (!due) return { title, day: null, time: null, priority, place };
  if (due.date.length === 10) return { title, day: due.date, time: null, priority, place };
  // Without a Z it is a time where the user is. Parts of a second do not matter.
  const time = new Date(due.date.replace(/\.\d+/, ""));
  const two = (number) => String(number).padStart(2, "0");
  const day = `${time.getFullYear()}-${two(time.getMonth() + 1)}-${two(time.getDate())}`;
  return { title, day, time: time.toISOString(), priority, place };
}

// By day, then by time, and tasks without one after them, the most urgent first: for Todoist that is 4.
function order(a, b) {
  const when = ({ day, time }) => `${day ?? "9999"} ${time ?? "9999"}`;
  const [one, two] = [when(a), when(b)];
  if (one !== two) return one < two ? -1 : 1;
  return b.priority - a.priority || a.place - b.place;
}

// The title without the signs of Markdown.
function plain(text) {
  return text
    .replace(/^\* /, "")
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
    .replace(/(\*\*\*|\*\*|\*|__|~~|`)(?=\S)(.+?)(?<=\S)\1/g, "$2")
    .replace(/\s+/g, " ")
    .trim();
}
