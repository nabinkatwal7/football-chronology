import type { Club } from "@/lib/types";

// FC Barcelona. Facts are from public record; honours are counted at the end of 2024–25.
// Crest is a stylised stand-in (the real badge is a registered trademark).
export const barcelona: Club = {
  slug: "barcelona",
  sportsDbId: "133739",
  name: "Futbol Club Barcelona",
  shortName: "FC Barcelona",
  founded: 1899,
  tagline: "Més que un club — more than a club.",
  nickname: "Blaugrana",
  city: "Barcelona",
  country: "Spain",
  stadium: {
    name: "Spotify Camp Nou",
    capacity: 99354,
    note: "pre-rebuild capacity; redevelopment is under way",
  },
  colorsLabel: "Blue & Garnet",
  about:
    "Founded in 1899 by Joan Gamper and a group of footballers, Barcelona are owned by their members and have shaped modern football through La Masia and a distinctive style of play.",
  honours: [
    { label: "La Liga titles", value: 28 },
    { label: "European Cups", value: 5 },
    { label: "Copas del Rey", value: 32 },
  ],
  theme: {
    primary: "#a50044",
    primaryLight: "#ff4f8b",
    secondary: "#004d98",
    accent: "#edbb00",
    seatColors: ["#004d98", "#a50044", "#004d98", "#a50044", "#edbb00"],
    hdri: "/hdri/stadium_exterior_2k.hdr",
    crest: { style: "stripes", initials: "FCB" },
  },
  events: [
    {
      id: "founded",
      year: 1899,
      date: "1899-11-29",
      category: "founded",
      icon: "🏛️",
      title: "Foot-Ball Club Barcelona is founded",
      description:
        "Swiss businessman Joan Gamper places an advert looking for players. Twelve men meet at the Gimnasio Solé on 29 November and found the club, with Walter Wild as its first president.",
    },
    {
      id: "coronacion",
      year: 1902,
      category: "trophy",
      icon: "🏆",
      title: "Copa de la Coronación",
      description:
        "Barcelona beat Madrid in the semi-final and Bizcaya in the final of the tournament held to mark the coronation of Alfonso XIII, a forerunner of the Copa del Rey.",
    },
    {
      id: "les-corts",
      year: 1922,
      date: "1922-05-20",
      category: "stadium",
      icon: "🏟️",
      title: "Camp de Les Corts opens",
      description:
        "The club's first purpose-built stadium opens with room for 30,000, and is later expanded to around 60,000.",
    },
    {
      id: "anthem-1925",
      year: 1925,
      date: "1925-06-14",
      category: "historic",
      icon: "📜",
      title: "The ground is closed after a crowd whistles the anthem",
      description:
        "The dictatorship of Primo de Rivera shuts Les Corts for six months after supporters jeer the royal march. Gamper is forced out as president soon afterwards.",
    },
    {
      id: "first-liga",
      year: 1929,
      category: "trophy",
      icon: "🏆",
      title: "Winners of the first La Liga",
      description:
        "Barcelona are crowned champions of the inaugural national league, a title that Madrid would not win until 1932.",
    },
    {
      id: "sunyol",
      year: 1936,
      date: "1936-08-06",
      category: "historic",
      icon: "🕯️",
      title: "President Josep Sunyol is killed",
      description:
        "Sunyol, a Catalan politician, is executed by Francoist troops at the start of the Civil War. The club's identity becomes entwined with Catalan resistance.",
    },
    {
      id: "eleven-one",
      year: 1943,
      date: "1943-06-13",
      category: "historic",
      icon: "📉",
      title: "11–1 in the Copa semi-final",
      description:
        "Real Madrid win the second leg 11–1 in a charged atmosphere under the Franco regime, still the heaviest defeat in the rivalry's history.",
    },
    {
      id: "kubala",
      year: 1951,
      category: "player",
      icon: "⚽",
      title: "Ladislao Kubala signs",
      description:
        "The Hungarian-born forward leads Barça to the 'five cups' season of 1951–52, and the club builds a new ground partly because of the crowds he draws.",
    },
    {
      id: "di-stefano-affair",
      year: 1953,
      category: "historic",
      icon: "📜",
      title: "The Di Stéfano affair",
      description:
        "Barcelona and Madrid both claim Alfredo Di Stéfano's rights. The federation's compromise leaves him at Madrid. The saga fuels the rivalry for decades.",
    },
    {
      id: "camp-nou-open",
      year: 1957,
      date: "1957-09-24",
      category: "stadium",
      icon: "🏟️",
      title: "Camp Nou inaugurated",
      description:
        "The new stadium opens with a capacity of around 93,000, among the largest in Europe.",
    },
    {
      id: "mes-que-un-club",
      year: 1968,
      date: "1968-01-24",
      category: "rebrand",
      icon: "🎨",
      title: "'Més que un club'",
      description:
        "In his inaugural speech as president, Narcís de Carreras declares Barcelona 'more than a club'. The phrase becomes the club's motto.",
    },
    {
      id: "cruyff-player",
      year: 1973,
      category: "player",
      icon: "⚽",
      title: "Johan Cruyff arrives",
      description:
        "The Dutch star joins from Ajax for a world-record fee. In February 1974 Barça beat Real Madrid 5–0 at the Bernabéu and win the league.",
    },
    {
      id: "cup-winners-cup",
      year: 1979,
      date: "1979-05-16",
      category: "trophy",
      icon: "🏆",
      title: "First Cup Winners' Cup",
      description:
        "Barcelona beat Fortuna Düsseldorf 4–3 after extra time in Basel to win their first UEFA trophy of the modern era.",
    },
    {
      id: "maradona",
      year: 1982,
      category: "player",
      icon: "⚽",
      title: "Diego Maradona signs",
      description:
        "The Argentine arrives from Boca Juniors for a then-world-record fee. He wins the Copa del Rey and Spanish Super Cup before leaving for Napoli in 1984.",
    },
    {
      id: "cruyff-manager",
      year: 1988,
      category: "manager",
      icon: "🧠",
      title: "Cruyff returns as manager",
      description:
        "He builds the 'Dream Team' around La Masia graduates and Pep Guardiola, winning four league titles in a row from 1991 to 1994.",
    },
    {
      id: "wembley-92",
      year: 1992,
      date: "1992-05-20",
      category: "trophy",
      icon: "🏆",
      title: "First European Cup at Wembley",
      description:
        "Ronald Koeman's extra-time free-kick beats Sampdoria 1–0, giving Barcelona the trophy they had chased for 37 years.",
    },
    {
      id: "milan-94",
      year: 1994,
      date: "1994-05-18",
      category: "historic",
      icon: "📉",
      title: "4–0 defeat by Milan in Athens",
      description:
        "The Dream Team, strong favourites, are beaten in the Champions League final by an AC Milan side missing key players.",
    },
    {
      id: "ronaldo-96",
      year: 1996,
      category: "player",
      icon: "⚽",
      title: "Ronaldo's single sensational season",
      description:
        "The Brazilian striker scores 47 goals in 49 games in 1996–97, winning the Cup Winners' Cup before leaving for Inter.",
    },
    {
      id: "laporta-ronaldinho",
      year: 2003,
      category: "financial",
      icon: "💷",
      title: "Laporta elected, Ronaldinho signs",
      description:
        "Joan Laporta wins the presidency on a promise of new signings. Ronaldinho joins from PSG, and the club is restored to the elite.",
    },
    {
      id: "messi-debut",
      year: 2004,
      date: "2004-10-16",
      category: "player",
      icon: "⚽",
      title: "Lionel Messi's first-team debut",
      description:
        "The 17-year-old comes on against Espanyol, the start of a 17-year career that will bring 672 goals for the club.",
    },
    {
      id: "paris-2006",
      year: 2006,
      date: "2006-05-17",
      category: "trophy",
      icon: "🏆",
      title: "Second European Cup",
      description:
        "Barcelona beat Arsenal 2–1 in Paris, coming from behind after the Gunners were reduced to ten men. The club also agrees to carry the UNICEF logo on its shirts.",
    },
    {
      id: "guardiola-sextuple",
      year: 2009,
      category: "trophy",
      icon: "🏆",
      title: "The sextuple",
      description:
        "In his first season as manager, Pep Guardiola wins La Liga, the Copa del Rey and the Champions League (2–0 against Manchester United in Rome), then adds the Super Cup, UEFA Super Cup and Club World Cup.",
    },
    {
      id: "ballon-dor-trio",
      year: 2010,
      category: "record",
      icon: "📈",
      title: "A Barça clean sweep of the Ballon d'Or",
      description:
        "Messi, Xavi and Iniesta take the top three places, all products of La Masia, a first in the award's history.",
    },
    {
      id: "wembley-2011",
      year: 2011,
      date: "2011-05-28",
      category: "trophy",
      icon: "🏆",
      title: "Fourth European Cup at Wembley",
      description:
        "Goals by Pedro, Messi and Villa beat Manchester United 3–1, with Guardiola's side at the peak of its tiki-taka style.",
    },
    {
      id: "messi-91",
      year: 2012,
      category: "record",
      icon: "📈",
      title: "Messi scores 91 goals in a calendar year",
      description:
        "He breaks Gerd Müller's record of 85 goals set in 1972, ending 2012 with 91 for club and country.",
    },
    {
      id: "treble-2015",
      year: 2015,
      date: "2015-06-06",
      category: "trophy",
      icon: "🏆",
      title: "A second treble",
      description:
        "Luis Enrique's side win La Liga, the Copa del Rey and the Champions League, beating Juventus 3–1 in Berlin. Messi, Suárez and Neymar score 122 goals in the season.",
    },
    {
      id: "remuntada",
      year: 2017,
      date: "2017-03-08",
      category: "record",
      icon: "📈",
      title: "La Remontada: 6–1 against PSG",
      description:
        "Trailing 4–0 from the first leg, Barcelona score three goals in the last seven minutes to progress, with Sergi Roberto's 95th-minute goal sealing it.",
    },
    {
      id: "neymar-record",
      year: 2017,
      date: "2017-08-03",
      category: "financial",
      icon: "💷",
      title: "Neymar leaves for PSG",
      description:
        "The Brazilian's €222 million release clause is triggered, the largest transfer fee in history. Barcelona spend much of it on Dembélé and Coutinho.",
    },
    {
      id: "eight-two",
      year: 2020,
      date: "2020-08-14",
      category: "historic",
      icon: "📉",
      title: "8–2 defeat by Bayern Munich",
      description:
        "In the one-off Champions League quarter-final in Lisbon, Barcelona suffer their heaviest European loss. Within days Messi tells the club he wants to leave.",
    },
    {
      id: "messi-exit",
      year: 2021,
      date: "2021-08-05",
      category: "financial",
      icon: "💷",
      title: "Messi departs amid financial crisis",
      description:
        "Laporta, re-elected in March, says debt and La Liga's salary limits make a new contract impossible. Messi leaves for Paris Saint-Germain.",
    },
    {
      id: "women-ucl",
      year: 2021,
      date: "2021-05-16",
      category: "trophy",
      icon: "🏆",
      title: "Barça Femení win the Champions League",
      description:
        "Barcelona beat Chelsea 4–0 in Gothenburg to win their first Women's Champions League. They win again in 2023 and 2024.",
    },
    {
      id: "montjuic",
      year: 2023,
      category: "stadium",
      icon: "🏟️",
      title: "Camp Nou closes for redevelopment",
      description:
        "The Espai Barça project begins. The men's team moves to the Estadi Olímpic Lluís Companys on Montjuïc for the interim.",
    },
    {
      id: "flick-treble",
      year: 2025,
      category: "trophy",
      icon: "🏆",
      title: "A domestic treble under Hansi Flick",
      description:
        "Barcelona win the Supercopa (5–2 against Madrid), the Copa del Rey (3–2 after extra time against Madrid) and La Liga, led by a young side including Lamine Yamal.",
    },
  ],
};
