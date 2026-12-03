import type { Title, Priority, UniverseId, Season } from '@/types';

type Input = [string, number, number, UniverseId, Priority, number, string, string?, number?];
const phaseRows: Input[][] = [
  [
    ['X-Men',2000,104,'fox','high',1,'Introduces the original mutant ensemble','Professor X, Magneto, Wolverine',36657],
    ['X2: X-Men United',2003,133,'fox','recommended',1,'Develops the mutant team and conflict','Wolverine, Nightcrawler, Professor X',36658],
    ['X-Men: The Last Stand',2006,104,'fox','optional',1,'Concludes the original trilogy','Magneto, Wolverine, Beast',36668],
    ['X-Men: First Class',2011,132,'fox','high',1,'Explores the beginnings of Xavier and Magneto','Professor X, Magneto, Mystique',49538],
    ['X-Men: Days of Future Past',2014,132,'fox','essential',1,'Connects eras through time travel','Wolverine, Professor X, Magneto',127585],
    ['Logan',2017,137,'fox','recommended',1,'A character-focused final chapter','Wolverine, Professor X',263115],
  ],
  [
    ['Iron Man',2008,126,'mcu','recommended',2,'The start of the MCU cinematic journey','Iron Man',1726],
    ['Captain America: The First Avenger',2011,124,'mcu','recommended',2,'Introduces Steve Rogers and his legacy','Steve Rogers, Bucky Barnes',1771],
    ['Thor',2011,115,'mcu','recommended',2,'Introduces Asgard, Thor, and Loki','Thor, Loki',10195],
    ['The Avengers',2012,143,'mcu','essential',2,'The first Avengers team assembles','Thor, Loki, Steve Rogers',24428],
    ['Avengers: Age of Ultron',2015,141,'mcu','high',2,'Expands the team and introduces Wanda','Scarlet Witch, Thor, Steve Rogers',99861],
    ['Captain America: Civil War',2016,147,'mcu','high',2,'Changes the Avengers team dynamic','Steve Rogers, Bucky Barnes, Black Panther',271110],
    ['Doctor Strange',2016,115,'mcu','high',2,'Introduces the mystic arts','Doctor Strange',284052],
    ['Thor: Ragnarok',2017,130,'mcu','recommended',2,'Moves Thor and Loki toward Infinity War','Thor, Loki',284053],
    ['Avengers: Infinity War',2018,149,'mcu','essential',2,'Sets up the universe-wide crisis','Thor, Doctor Strange, Scarlet Witch',299536],
    ['Avengers: Endgame',2019,181,'mcu','essential',2,'Closes the Infinity Saga and establishes its aftermath','Thor, Steve Rogers, Ant-Man',299534],
  ],
  [
    ['WandaVision',2021,350,'mcu','high',3,'Follows Wanda after Endgame','Scarlet Witch',85271],
    ['The Falcon and the Winter Soldier',2021,300,'mcu','high',3,'Establishes Sam Wilson as Captain America','Sam Wilson, Bucky Barnes',88396],
    ['Loki Season 1',2021,300,'tva','essential',3,'Introduces TVA and branching timelines','Loki',84958],
    ['Shang-Chi and the Legend of the Ten Rings',2021,132,'mcu','recommended',3,'Introduces Shang-Chi and the Ten Rings','Shang-Chi',566525],
    ['Spider-Man: No Way Home',2021,148,'mcu','high',3,'Explores visitors from alternate realities','Doctor Strange',634649],
    ['Doctor Strange in the Multiverse of Madness',2022,126,'mcu','essential',3,'Explores multiverse travel and incursion risks','Doctor Strange, Scarlet Witch',453395],
    ['Thor: Love and Thunder',2022,119,'mcu','optional',3,'Continues Thor’s post-Endgame story','Thor',616037],
    ['Black Panther: Wakanda Forever',2022,161,'mcu','recommended',3,'Follows Wakanda after a major loss','Shuri',505642],
    ['Ant-Man and the Wasp: Quantumania',2023,125,'mcu','recommended',3,'Explores the Quantum Realm','Ant-Man',640146],
    ['Loki Season 2',2023,300,'tva','essential',3,'Continues the TVA timeline story','Loki',84958],
    ['Deadpool & Wolverine',2024,128,'deadpool','essential',3,'Connects Deadpool, Wolverine, and the TVA','Deadpool, Wolverine',533535],
  ],
  [
    ['Captain America: Brave New World',2025,118,'mcu','high',4,'Continues Sam Wilson’s Captain America journey','Sam Wilson',822119],
    ['Thunderbolts*',2025,127,'mcu','essential',4,'Introduces the new team and Sentry','Yelena Belova, Bucky Barnes, Sentry',986056],
    ['The Fantastic Four: First Steps',2025,115,'fantastic-four','essential',4,'Introduces the new Fantastic Four family','Mister Fantastic, Invisible Woman, Human Torch, The Thing',617126],
  ],
  [
    ['Fantastic Four',2005,106,'other','optional',5,'Earlier screen interpretation of the team','Mister Fantastic, Invisible Woman',9738],
    ['Fantastic Four: Rise of the Silver Surfer',2007,92,'other','optional',5,'Continues the 2005 Fantastic Four films','Mister Fantastic, Human Torch',1979],
    ['Fantastic Four (2015)',2015,100,'other','optional',5,'A separate cinematic interpretation','Mister Fantastic, The Thing',166424],
    ['Deadpool',2016,108,'deadpool','recommended',5,'Introduces Wade Wilson’s screen story','Deadpool',293660],
    ['Deadpool 2',2018,119,'deadpool','recommended',5,'Develops Wade’s ensemble','Deadpool',383498],
    ['The Marvels',2023,105,'mcu','optional',5,'Adds context for an alternate-reality encounter','Beast',609681],
  ],
];
function slugify(value: string) { return value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
const seriesEpisodes: Record<string, number> = { wandavision: 9, 'the-falcon-and-the-winter-soldier': 6, 'loki-season-1': 6, 'loki-season-2': 6 };
const palette = ['#6a9f81','#4b6892','#7d6b91','#9b684b','#577873','#ae844f','#786b97','#aa555d'];
const dependencies:Record<string,string[]>={
  'x-men-days-of-future-past':['x-men','x-men-first-class'],
  'avengers-infinity-war':['the-avengers','captain-america-civil-war'],
  'avengers-endgame':['avengers-infinity-war'],
  'doctor-strange-in-the-multiverse-of-madness':['doctor-strange','wandavision'],
  'loki-season-2':['loki-season-1'],
  'deadpool-wolverine':['loki-season-1','deadpool-2'],
};
export const titles: Title[] = phaseRows.flatMap((rows, index) => rows.map((row, position) => {
  const [name,year,runtime,universe,priority,,relevance,people,tmdbId] = row;
  const slug = slugify(name);
  const count = seriesEpisodes[slug];
  const seasons: Season[] | undefined = count ? [{ number: Number(slug.slice(-1)) || 1, episodes: Array.from({length:count}, (_,i) => ({id:`${slug}-e${i+1}`,number:i+1,title:`Episode ${i+1}`,runtime:Math.round(runtime/count)})) }] : undefined;
  return { slug, name, year, kind:count?'series':'movie',phase:index+1,universe,priority,runtime,relevance,characters:people?.split(', ') ?? [],tmdbId,seasons,dependencies:dependencies[slug],synopsis:`An editorial viewing pick for the road to Doomsday. ${relevance}.`,color:palette[(index*3+position)%palette.length],postCredits:false };
}));
export const titleBySlug = Object.fromEntries(titles.map(title => [title.slug,title])) as Record<string,Title>;
export const phases = ['X-Men universe','Infinity Saga','Multiverse Saga','Direct preparation','Extended preparation'];
export const universeNames: Record<UniverseId,string> = {mcu:'Marvel Cinematic Universe',fox:'Fox X-Men films','fantastic-four':'Fantastic Four (2025)',deadpool:'Deadpool films',tva:'TVA','other':'Alternate film continuity'};
