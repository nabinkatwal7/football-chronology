import type { Club } from "@/lib/types";

// Real Madrid CF. Facts are from public record; honours are counted at the end of 2024–25.
// Crest is a stylised stand-in (the real badge is a registered trademark).
export const realMadrid: Club = {
  slug: "real-madrid",
  sportsDbId: "133738",
  name: "Real Madrid Club de Fútbol",
  shortName: "Real Madrid",
  founded: 1902,
  tagline: "Hala Madrid — the most decorated club in Europe.",
  nickname: "Los Blancos",
  city: "Madrid",
  country: "Spain",
  stadium: {
    name: "Santiago Bernabéu",
    capacity: 80000,
    note: "approx., after renovation",
  },
  colorsLabel: "White & Gold",
  about:
    "Founded in 1902, Real Madrid have won more European Cups than any other club and dominated the first decade of continental football.",
  honours: [
    { label: "La Liga titles", value: 36 },
    { label: "European Cups", value: 15 },
    { label: "Copas del Rey", value: 20 },
  ],
  theme: {
    primary: "#2f6fd1",
    primaryLight: "#7fa8ff",
    secondary: "#ffffff",
    accent: "#febe10",
    seatColors: ["#f4f4f8", "#e6e6ee", "#ffffff", "#c9b8ff", "#febe10"],
    hdri: "/hdri/stadium_01_2k.hdr",
    crest: { style: "band", initials: "RM" },
  },
  events: [
    {
      id: "founded",
      year: 1902,
      date: "1902-03-06",
      category: "founded",
      icon: "🏛️",
      title: "Madrid Football Club is founded",
      description:
        "Led by Juan Padrós and brothers Julián and Carlos Palacios, the club is formally constituted in March 1902; Julián Palacios becomes the first president.",
    },
    {
      id: "copa-1905",
      year: 1905,
      category: "trophy",
      icon: "🏆",
      title: "First Copa del Rey",
      description:
        "Madrid beat Athletic Bilbao in the final to win the first of four consecutive Copa titles (1905–1908).",
    },
    {
      id: "real-title",
      year: 1920,
      date: "1920-06-29",
      category: "rebrand",
      icon: "👑",
      title: "King Alfonso XIII grants the 'Real' title",
      description:
        "The monarch bestows the royal title on the club and a crown is added to the crest. The name becomes Real Madrid Club de Fútbol.",
    },
    {
      id: "chamartin",
      year: 1923,
      date: "1923-05-17",
      category: "stadium",
      icon: "🏟️",
      title: "Estadio Chamartín opens",
      description:
        "Madrid move into their own ground in the north of the city, a home that will later be rebuilt as the Santiago Bernabéu.",
    },
    {
      id: "la-liga-founded",
      year: 1929,
      category: "historic",
      icon: "📜",
      title: "A founding member of La Liga",
      description:
        "Real Madrid are one of the ten clubs in the first national league season. They have never been relegated.",
    },
    {
      id: "first-league",
      year: 1932,
      category: "trophy",
      icon: "🏆",
      title: "First La Liga title",
      description:
        "Madrid win the 1931–32 league, and retain it the following season. The club briefly dropped 'Real' from its name during the Second Republic (1931–1939).",
    },
    {
      id: "bernabeu-president",
      year: 1943,
      date: "1943-09-15",
      category: "manager",
      icon: "🧠",
      title: "Santiago Bernabéu becomes president",
      description:
        "A former player and club official, Bernabéu leads the club for 35 years, rebuilding the stadium and setting up the European Cup era.",
    },
    {
      id: "new-chamartin",
      year: 1947,
      date: "1947-12-14",
      category: "stadium",
      icon: "🏟️",
      title: "Nuevo Estadio Chamartín inaugurated",
      description:
        "The new ground opens against Os Belenenses with room for about 75,000. It is renamed the Santiago Bernabéu in 1955.",
    },
    {
      id: "di-stefano",
      year: 1953,
      category: "player",
      icon: "⚽",
      title: "Alfredo Di Stéfano arrives",
      description:
        "After a famously disputed transfer involving Barcelona, the Argentine forward joins Madrid and becomes the engine of the great side of the 1950s.",
    },
    {
      id: "european-cup-1956",
      year: 1956,
      date: "1956-06-13",
      category: "trophy",
      icon: "🏆",
      title: "First European Cup",
      description:
        "Madrid beat Stade de Reims 4–3 in Paris in the first European Cup final, starting a run of five consecutive titles (1956–1960).",
    },
    {
      id: "puskas",
      year: 1958,
      category: "player",
      icon: "⚽",
      title: "Ferenc Puskás signs",
      description:
        "The Hungarian star joins Di Stéfano in attack. Together they form one of football's greatest partnerships.",
    },
    {
      id: "frankfurt-7-3",
      year: 1960,
      date: "1960-05-18",
      category: "record",
      icon: "📈",
      title: "7–3 over Eintracht Frankfurt",
      description:
        "At Hampden Park, Di Stéfano scores a hat-trick and Puskás four as Madrid win a fifth straight European Cup in what is often called the greatest final ever played.",
    },
    {
      id: "inter-1964",
      year: 1964,
      date: "1964-05-27",
      category: "historic",
      icon: "📉",
      title: "Defeat in Vienna ends an era",
      description:
        "Madrid lose the 1964 European Cup final 3–1 to Inter. Di Stéfano leaves the club later that year.",
    },
    {
      id: "yeye-1966",
      year: 1966,
      date: "1966-05-11",
      category: "trophy",
      icon: "🏆",
      title: "The Ye-yé side wins a sixth European Cup",
      description:
        "A team of young Spanish players beat Partizan Belgrade 2–1 in Brussels, the first European Cup won by Madrid with an all-Spanish line-up.",
    },
    {
      id: "quinta-buitre",
      year: 1986,
      category: "trophy",
      icon: "🏆",
      title: "La Quinta del Buitre",
      description:
        "Emilio Butragueño and fellow academy graduates drive five straight league titles (1985–86 to 1989–90) and back-to-back UEFA Cups in 1985 and 1986.",
    },
    {
      id: "septima",
      year: 1998,
      date: "1998-05-20",
      category: "trophy",
      icon: "🏆",
      title: "La Séptima",
      description:
        "Predrag Mijatović's goal beats Juventus 1–0 in Amsterdam, ending a 32-year wait for a seventh European Cup.",
    },
    {
      id: "perez-figo",
      year: 2000,
      category: "financial",
      icon: "💷",
      title: "Florentino Pérez and the first Galácticos",
      description:
        "Pérez wins the presidency partly by promising to sign Luís Figo from Barcelona. The 'Galácticos' policy of signing the world's biggest stars begins.",
    },
    {
      id: "club-century",
      year: 2000,
      date: "2000-12-11",
      category: "record",
      icon: "🥇",
      title: "FIFA Club of the Century",
      description:
        "FIFA names Real Madrid the best club of the 20th century. The same year they win an eighth European Cup, beating Valencia 3–0 in Paris.",
    },
    {
      id: "zidane-volley",
      year: 2002,
      date: "2002-05-15",
      category: "trophy",
      icon: "🏆",
      title: "Zidane's volley wins the Novena",
      description:
        "In the club's centenary year, Zinedine Zidane's left-footed volley beats Bayer Leverkusen 2–1 at Hampden Park for a ninth European Cup.",
    },
    {
      id: "valdebebas",
      year: 2005,
      category: "stadium",
      icon: "🏟️",
      title: "Ciudad Real Madrid opens",
      description:
        "A state-of-the-art training complex opens in Valdebebas, providing a home for the first team and the academy.",
    },
    {
      id: "cristiano-signs",
      year: 2009,
      category: "player",
      icon: "⚽",
      title: "Cristiano Ronaldo signs",
      description:
        "A then world-record fee of around €94 million brings Ronaldo from Manchester United. He becomes the club's all-time top scorer.",
    },
    {
      id: "alcorcon",
      year: 2009,
      date: "2009-10-27",
      category: "historic",
      icon: "📉",
      title: "The Alcorcón humiliation",
      description:
        "Third-tier Alcorcón win 4–0 at home in the Copa del Rey, a rare shock for a club that had just spent heavily in the summer.",
    },
    {
      id: "record-100",
      year: 2012,
      category: "record",
      icon: "📈",
      title: "A record 100-point title",
      description:
        "Under José Mourinho, Madrid win La Liga with 100 points and 121 goals, both records at the time.",
    },
    {
      id: "decima",
      year: 2014,
      date: "2014-05-24",
      category: "trophy",
      icon: "🏆",
      title: "La Décima",
      description:
        "Sergio Ramos equalises in the 93rd minute in Lisbon and Madrid beat Atlético 4–1 after extra time to claim a tenth European Cup.",
    },
    {
      id: "zidane-three",
      year: 2016,
      category: "manager",
      icon: "🧠",
      title: "Zidane's three-peat begins",
      description:
        "Appointed in January 2016, Zinedine Zidane wins the Champions League three years running (2016, 2017, 2018), the first club to do so in the competition's modern format.",
    },
    {
      id: "ronaldo-leaves",
      year: 2018,
      date: "2018-07-10",
      category: "player",
      icon: "⚽",
      title: "Cristiano Ronaldo leaves for Juventus",
      description:
        "He departs as the club's all-time leading scorer with 450 goals in 438 games, after winning four Champions Leagues.",
    },
    {
      id: "women-team",
      year: 2020,
      category: "historic",
      icon: "📜",
      title: "Real Madrid Femenino founded",
      description:
        "The club takes over CD Tacón and creates its women's section, which plays in the top flight from its first season.",
    },
    {
      id: "super-league",
      year: 2021,
      date: "2021-04-18",
      category: "financial",
      icon: "💷",
      title: "European Super League announced",
      description:
        "Real Madrid and Florentino Pérez, as its first chairman, are among twelve founders of a breakaway league. The project collapses within days after widespread opposition.",
    },
    {
      id: "catorce",
      year: 2022,
      date: "2022-05-28",
      category: "trophy",
      icon: "🏆",
      title: "Catorce — comebacks and a 14th European Cup",
      description:
        "After late comebacks against PSG, Chelsea and Manchester City, Vinícius Júnior's goal beats Liverpool 1–0 in Paris.",
    },
    {
      id: "bernabeu-rebuilt",
      year: 2023,
      category: "stadium",
      icon: "🏟️",
      title: "The new Bernabéu takes shape",
      description:
        "A redevelopment begun in 2019 adds a retractable roof, a 360-degree video screen and a retractable pitch, with the rebuilt stadium coming into full use through 2024.",
    },
    {
      id: "fifteen",
      year: 2024,
      date: "2024-06-01",
      category: "trophy",
      icon: "🏆",
      title: "A 15th European Cup",
      description:
        "Dani Carvajal and Vinícius Júnior score as Madrid beat Borussia Dortmund 2–0 at Wembley. Kylian Mbappé joins on a free transfer the same month.",
    },
  ],
};
