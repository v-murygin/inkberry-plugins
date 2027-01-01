// The days since a date, and a button that starts again. `state` has `since`, the day on which the button
// did so, `date`, the day that stood in the settings then, `record`, and `before`, all that for "Undo".
// `asked` is when the button was pressed for the first time: only a second press counts.
const DAY = 86400000;
const WAIT = 4 * 60000;

const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

export function run(event, { now, settings, state }) {
  const time = new Date(now);
  const today = new Date(Date.UTC(time.getFullYear(), time.getMonth(), time.getDate())).toISOString().slice(0, 10);

  let { since = null, date = null, record = 0, before = null, asked = null } = state;
  // A new day in the settings counts more than the button.
  const start = () => (since && date === settings.date ? since : settings.date);
  const days = () => (start() && start() <= today ? daysBetween(start(), today) : null);

  if (event.type === "action" && event.id === "again" && days()) {
    // `item` is the time of the question that the panel showed when the button was pressed.
    if (event.item === asked) {
      before = { since, date, record };
      record = Math.max(record, days());
      [since, date, asked] = [today, settings.date, null];
    } else {
      asked = now;
    }
  }
  if (event.type === "action" && event.id === "undo") {
    asked = null;
    if (before && days() === 0) ({ since, date, record } = before);
    before = null;
  }

  const asks = asked !== null && time - new Date(asked) < WAIT;
  return {
    view: { days: days(), since: start(), record, asks },
    state: { since, date, record, before, asked },
    // A press counts only for an action whose item is not empty.
    items: { again: asks ? asked : "ask" },
  };
}
