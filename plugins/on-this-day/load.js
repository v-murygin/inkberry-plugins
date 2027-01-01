// Asks for the events of today and tomorrow, so that the page can change at midnight.
// Wikipedia has such a list in these languages only.
const LANGUAGES = ["de", "en", "es", "fr", "it", "pt", "ru", "tr", "zh"];
// Wikimedia wants each program to say where its makers can be reached.
const headers = { "user-agent": "inkberry-on-this-day/1.0.1 (https://github.com/v-murygin/inkberry-plugins)" };

export async function load({ panel }) {
  const own = panel.language.split("-")[0];
  const language = LANGUAGES.includes(own) ? own : "en";
  const now = new Date();
  const days = await Promise.all([0, 1].map((ahead) =>
    history(language, new Date(now.getFullYear(), now.getMonth(), now.getDate() + ahead))));
  if (!days[0].events.length) throw new Error("Wikipedia has no events for today");
  return { language, days };
}

async function history(language, day) {
  const [year, month, date] = [day.getFullYear(), day.getMonth() + 1, day.getDate()]
    .map((part) => String(part).padStart(2, "0"));
  const answer = await fetch(
    `https://${language}.wikipedia.org/api/rest_v1/feed/onthisday/selected/${month}/${date}`,
    // The panel has only the simplified signs of Chinese.
    { headers: language === "zh" ? { ...headers, "accept-language": "zh-cn" } : headers },
  );
  if (!answer.ok) throw new Error(`Wikipedia answered ${answer.status}`);
  const { selected } = await answer.json();
  return { date: `${year}-${month}-${date}`, events: choose(selected ?? [], Number(year)) };
}

// The first event is the one with the roundest anniversary, if its text is not too long for large
// letters. Each of the others lies as far as possible from those before it, so that any number of
// them has old and new times.
// War and violence come after everything else that is as good.
function choose(selected, year) {
  const texts = new Set();
  let rest = selected
    .map((event) => ({ year: event.year, age: year - event.year, text: clean(event.text) }))
    .filter(({ year, age, text }) => year > 0 && age > 0 && text && !texts.has(text) && texts.add(text))
    .sort((a, b) => a.text.length - b.text.length);
  // Long texts are left out while there are enough short ones.
  const fitting = rest.filter(({ text }) => text.length <= 170);
  if (fitting.length >= 3) rest = fitting.slice(0, Math.max(6, Math.ceil(fitting.length * 0.6)));

  const chosen = [];
  while (rest.length && chosen.length < 6) {
    const worth = chosen.length
      ? ({ age }) => Math.min(...chosen.map((other) => Math.abs(Math.log((age + 20) / (other.age + 20)))))
      : ({ age, text }) => [100, 50, 25, 10, 5, 1].find((step) => age % step === 0) / Math.max(text.length, 120) ** 2;
    const weight = (event) => worth(event) * (VIOLENCE.test(event.text) ? 0.1 : 1);
    const best = rest.reduce((a, b) => (weight(b) > weight(a) ? b : a));
    chosen.push(best);
    rest = rest.filter((event) => event !== best);
  }
  return chosen;
}

// Words for it in the languages above.
const VIOLENCE = new RegExp([
  "\\bwars?\\b|battle|siege|sacked|coup d|kill|murder|massacre|assassinat|execut|shooting|shot|bomb|attack|terroris|hijack|rape|lynch|hostage",
  "krieg|schlacht|töte|getötet|ermord|mord|massaker|hingericht|attentat|anschlag|angriff|überfall|geisel",
  "guerra|batalla|asesin|matan|mata a|masacre|ejecut|ataque|atentado|fusil",
  "guerre|bataille|assassin|tuent|tués|meurtr|exécut|attaque|fusill|otage",
  "guerra|battaglia|uccis|uccid|omicid|strage|giustizia|attacc|fucilat|ostagg",
  "batalha|matam|mortos|executad|atacam|refém",
  "войн|битв|сражен|уби[тлв]|казн|расстрел|теракт|взорв|напад|штурм|резн|заложник|погибл",
  "savaş|öldür|katliam|idam|saldır|suikast|bomba|rehin",
  "战争|战役|杀|屠|处决|袭击|恐怖|爆炸|枪|遇刺|劫",
].join("|"), "i");

// Notes such as "(pictured)" belong to the picture on the page of Wikipedia.
const NOTE = /\s*[(（][^()（）]*(pictured|depicted|illustrated|im Bild|Foto|photo|imagen|imagem|immagine|на илл|на фото|на рис|портрет|resim|图)[^()（）]*[)）]/gi;

function clean(text) {
  const plain = text
    .replace(/\u00ad/g, "")
    .replace(NOTE, "")
    .replace(/\s+/g, " ")
    .replace(/ ([,.])(?=\s|$)/g, "$1")
    .trim();
  return plain.charAt(0).toUpperCase() + plain.slice(1);
}
