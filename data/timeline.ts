import type { TimelineEvent } from "@/lib/types";

// Fictional history of Redmoor United. Add events here; they are sorted automatically.
const raw: TimelineEvent[] = [
  {
    id: "founded",
    year: 1902,
    date: "1902-03-14",
    category: "founded",
    icon: "🏛️",
    title: "Redmoor Mill FC is founded",
    description:
      "Workers at the Redmoor cotton mill form a football club after a Saturday kickabout turns into a challenge match. Twenty-three shillings fund the first kit.",
  },
  {
    id: "first-ground",
    year: 1905,
    category: "stadium",
    icon: "🏟️",
    title: "First home: Cinder Lane",
    description:
      "The club leases a patch of reclaimed colliery land. A single wooden stand holds 800 fans and leaks in the rain.",
  },
  {
    id: "league-entry",
    year: 1909,
    category: "historic",
    icon: "📜",
    title: "Elected to the Football League",
    description:
      "After three strong seasons in the Northern Alliance, Redmoor are voted into the Second Division by a single vote.",
  },
  {
    id: "rename-united",
    year: 1912,
    category: "rebrand",
    icon: "🎨",
    title: "Becomes Redmoor United",
    description:
      "A merger with local rivals Moor Rovers creates Redmoor United. The famous crimson shirts and white shorts are adopted.",
  },
  {
    id: "promotion-1921",
    year: 1921,
    category: "historic",
    icon: "📜",
    title: "First promotion to the top flight",
    description:
      "A 4–1 win on the final day secures second place and a first-ever season among the elite.",
  },
  {
    id: "arthur-bell",
    year: 1927,
    category: "player",
    icon: "⚽",
    title: "Arthur Bell signs",
    description:
      "A miner's son from Ashby, Bell scores 212 goals in 11 seasons and becomes the club's first national hero.",
  },
  {
    id: "first-league",
    year: 1934,
    category: "trophy",
    icon: "🏆",
    title: "First League Championship",
    description:
      "Under manager Harold Teasdale, Redmoor win the title by five points, clinching it at home with a 3–0 derby victory.",
  },
  {
    id: "moorfield-park",
    year: 1938,
    category: "stadium",
    icon: "🏟️",
    title: "Moorfield Park opens",
    description:
      "The club moves to a purpose-built 45,000-capacity ground. The opening match draws a then-record crowd of 44,812.",
  },
  {
    id: "war-years",
    year: 1941,
    category: "historic",
    icon: "📜",
    title: "Wartime suspension",
    description:
      "Moorfield Park is damaged in an air raid. Fourteen players and staff serve; competitive football is suspended until 1946.",
  },
  {
    id: "fa-cup-1948",
    year: 1948,
    category: "trophy",
    icon: "🏆",
    title: "FA Cup winners",
    description:
      "A 2–1 extra-time win at Wembley delivers the first major cup. Captain Joe Hallam lifts the trophy in a soaked crimson shirt.",
  },
  {
    id: "relegation-1955",
    year: 1955,
    category: "historic",
    icon: "📉",
    title: "Relegation heartbreak",
    description:
      "Defeat on the final day sends Redmoor down after 34 years in the top flight. 20,000 fans sing on the terraces afterwards.",
  },
  {
    id: "ross-mcallister",
    year: 1958,
    category: "manager",
    icon: "🧠",
    title: "Ross McAllister takes charge",
    description:
      "The 38-year-old Scot promises promotion in two years and introduces a youth-first policy that shapes the club for decades.",
  },
  {
    id: "promotion-1960",
    year: 1960,
    category: "historic",
    icon: "📜",
    title: "Back in the big time",
    description:
      "McAllister's side go unbeaten through the final 19 games to return to the First Division as champions.",
  },
  {
    id: "plane-tragedy",
    year: 1964,
    category: "historic",
    icon: "🕯️",
    title: "The Lisbon coach tragedy",
    description:
      "A team coach returning from a friendly crashes in fog, killing three players. A memorial garden at Moorfield Park remembers them.",
  },
  {
    id: "second-league",
    year: 1967,
    category: "trophy",
    icon: "🏆",
    title: "Second League title",
    description:
      "A rebuilt young side nicknamed 'The Moor Boys' win the league on goal difference after a dramatic final day.",
  },
  {
    id: "danny-reyes",
    year: 1969,
    category: "player",
    icon: "⚽",
    title: "Danny Reyes breaks through",
    description:
      "The 17-year-old winger scores on debut and is voted Young Player of the Year. He stays 16 years and plays 612 games.",
  },
  {
    id: "europe-first",
    year: 1971,
    category: "historic",
    icon: "🌍",
    title: "First European campaign",
    description:
      "Redmoor debut in the Fairs Cup, beating Dinamo Brasov 5–0 at home in front of 52,000.",
  },
  {
    id: "kit-sponsor",
    year: 1979,
    category: "financial",
    icon: "💷",
    title: "First shirt sponsor",
    description:
      "Local brewer Moorgate Ales pays £120,000 a year to appear on the shirt, a deal that raises eyebrows and funds a new training ground.",
  },
  {
    id: "european-cup-1982",
    year: 1982,
    category: "trophy",
    icon: "🏆",
    title: "European Cup winners",
    description:
      "A 1–0 win over Hamburg in Rotterdam makes Redmoor champions of Europe. Reyes scores the only goal in the 78th minute.",
  },
  {
    id: "manager-longstaff",
    year: 1986,
    category: "manager",
    icon: "🧠",
    title: "Sir Alan Longstaff appointed",
    description:
      "Longstaff arrives and stays 26 years, becoming the most successful and longest-serving manager in club history.",
  },
  {
    id: "goal-record",
    year: 1989,
    category: "record",
    icon: "📈",
    title: "Record 98 league goals",
    description:
      "Striker Marco Ferretti scores 41 as Redmoor set a club record for goals in a season that still stands.",
  },
  {
    id: "all-seater",
    year: 1994,
    category: "stadium",
    icon: "🏟️",
    title: "Moorfield Park becomes all-seater",
    description:
      "A £28m redevelopment adds a new north stand, raising capacity to 54,000 and bringing the stadium up to modern safety standards.",
  },
  {
    id: "double-1996",
    year: 1996,
    category: "trophy",
    icon: "🏆",
    title: "The first Double",
    description:
      "League champions and FA Cup winners in the same season. Longstaff's side lose only three league games all year.",
  },
  {
    id: "plc-listing",
    year: 1998,
    category: "financial",
    icon: "💷",
    title: "Stock market flotation",
    description:
      "Redmoor United floats on the London Stock Exchange, valuing the club at £210m and funding a new academy.",
  },
  {
    id: "rebrand-2001",
    year: 2001,
    category: "rebrand",
    icon: "🎨",
    title: "New crest and identity",
    description:
      "A modernised crest drops the factory chimney for a stylised moor hawk. Supporters' groups petition and the chimney is kept as a banner motif.",
  },
  {
    id: "treble",
    year: 2003,
    category: "trophy",
    icon: "🏆",
    title: "The Treble",
    description:
      "League, FA Cup and European Cup in a single season, the high-water mark of the Longstaff era and the first English treble for the club.",
  },
  {
    id: "invincibles",
    year: 2006,
    category: "record",
    icon: "📈",
    title: "Unbeaten league run: 49 games",
    description:
      "Redmoor go 49 league matches without defeat, a national record, before losing 2–1 at an old rival's ground.",
  },
  {
    id: "takeover",
    year: 2010,
    category: "financial",
    icon: "💷",
    title: "Takeover by Halvorsen Group",
    description:
      "A Scandinavian investment group buys the club for £740m, delists it from the stock exchange and commits to infrastructure spending.",
  },
  {
    id: "longstaff-retires",
    year: 2012,
    category: "manager",
    icon: "🧠",
    title: "Longstaff retires",
    description:
      "After 26 years and 17 major trophies, the manager bows out with a 5–1 win. The south stand is renamed in his honour.",
  },
  {
    id: "expansion",
    year: 2016,
    category: "stadium",
    icon: "🏟️",
    title: "Moorfield Park expansion",
    description:
      "The east stand is rebuilt, taking capacity to 61,200. A new club museum opens beneath it.",
  },
  {
    id: "women-team",
    year: 2018,
    category: "historic",
    icon: "📜",
    title: "Redmoor United Women turn professional",
    description:
      "The women's team, founded in 1989, is fully professionalised and begins playing league fixtures at Moorfield Park.",
  },
  {
    id: "league-2021",
    year: 2021,
    category: "trophy",
    icon: "🏆",
    title: "20th League Championship",
    description:
      "Under manager Elena Vasquez, Redmoor reclaim the title after an eight-year wait, finishing on 94 points.",
  },
  {
    id: "carbon-neutral",
    year: 2023,
    category: "record",
    icon: "🌱",
    title: "First carbon-neutral stadium",
    description:
      "Solar panels and a rainwater system make Moorfield Park the first fully carbon-neutral top-flight ground in the country.",
  },
  {
    id: "current-era",
    year: 2025,
    category: "historic",
    icon: "✨",
    title: "A new generation",
    description:
      "With an academy-heavy squad and a 123-year history behind them, Redmoor United look ahead to a second century of glory.",
  },
];

export const timeline: TimelineEvent[] = [...raw].sort(
  (a, b) => a.year - b.year || (a.date ?? "").localeCompare(b.date ?? ""),
);
