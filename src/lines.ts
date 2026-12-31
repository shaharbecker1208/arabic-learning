import central from './central.json';
import riders from './riders.json';
import {UNITS,type Listen,type Unit} from './content.ts';
/** The big stages. Four bus lines, then trains that go further and faster. Planned ones have no passengers yet. */
export type Way={id:string;name:string;sign:string;goal:string;units:Unit[]};
const way=(id:string,name:string,sign:string,goal:string,units=(riders.ways as Record<string,string[]>)[id]?.join(' ')??'')=>({id,name,sign,goal,units:units.split(' ').filter(Boolean).map(x=>UNITS.find(u=>u.id===x)!)});
export const LINES:Way[]=[
  way('1','קו 1','1','להבין מי מדבר ועל מה','basics hello polite smalltalk about who'),
  way('2','קו 2','2','איפה, מתי, כמה, ומי במשפחה','where numbers time days plans family'),
  way('3','קו 3','3','להסתדר במכולת, במונית ואצל הרופא'),
  way('4','קו 4','4','רגשות, בית, ומה היה אתמול'),
  way('5','רכבת קלה','tram','לספר סיפור קצר, מההתחלה ועד הסוף'),
  way('6','רכבת בין עירונית','train','תוכניות, סיבות והשוואות'),
  way('7','רכבת אקספרס','fast','דיבור מהיר, סלנג והומור'),
  way('8','רכבת חוצת יבשות','globe','ניבים אחרים: ירדן, לבנון, סוריה ומצרים'),
];
export const lineOf=(id?:string)=>LINES.find(l=>l.units.some(u=>u.id===id));
export const CENTRAL=central as unknown as Record<string,Listen>;
