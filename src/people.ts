import riders from './riders.json';
/** The passengers, one for each unit.
    They are people first: always in full colour, always with a name. Progress is shown around them, never on their skin.
    Skin tones run across the real range here and are not tied to a role or a mood. Clothes are never a skin colour. */
export type Hair='bald'|'short'|'long'|'cap'|'bun'|'beard'|'glasses'|'curly'|'scarf'|'mustache'|'doctor';
/** What can be chosen for a character. A Person is drawn from it. */
export type Look={skin:number;hair:Hair;tint:string;shirt:string;cloth?:string;specs?:boolean;beard?:'mustache'|'beard'};
export type Person={name:string;f:boolean;hair:Hair;tint:string;skin:number;shirt:string;/** Colour of a head scarf. */cloth?:string;specs?:boolean;beard?:'mustache'|'beard';tease:string;story:string};
const WHITE='#ffffff',DARK='#2f3b45',SAGE='#5f7f78',CREAM='#f3ead9';
export const PEOPLE:Record<string,Person>={
  basics:{name:'סאמי',f:false,hair:'short',tint:'#2b1d18',skin:1,shirt:DARK,tease:'בשיחת טלפון קצרה.',story:'סוגר עניין בשתי מילים: כן, יאללה.'},
  hello:{name:'מונא',f:true,hair:'long',tint:'#4a2f20',skin:2,shirt:WHITE,tease:'הטלפון שלה מצלצל.',story:'התקשרו אליה רק כדי לשאול מה שלומה.'},
  where:{name:'רמי',f:false,hair:'cap',tint:'#2b1d18',skin:3,shirt:WHITE,tease:'שואלים אותו איפה הוא.',story:'באוטובוס, בדרך, כבר מגיע.'},
  time:{name:'לינא',f:true,hair:'bun',tint:'#221816',skin:4,shirt:SAGE,tease:'מסתכלת על השעון ועונה.',story:'עוד כמה דקות והיא שם.'},
  days:{name:'טארק',f:false,hair:'mustache',tint:'#221816',skin:2,shirt:CREAM,tease:'מחפש יום פנוי.',story:'עבר על כל השבוע, ומצא לילה אחד.'},
  plans:{name:'ראניה',f:true,hair:'long',tint:'#7a4a2a',skin:0,shirt:DARK,tease:'מנסה לקבוע בטלפון.',story:'היום לא, מחר לא, מחרתיים בלילה.'},
  family:{name:'ח\'אלד',f:false,hair:'beard',tint:'#3b2a22',skin:0,shirt:SAGE,tease:'עונה לטלפון ומחייך.',story:'שיחה עם אמא, לשמוע מה שלומה ומה שלום כולם.'},
  grocery:{name:'עומר',f:false,hair:'glasses',tint:'#c9c6c0',skin:2,shirt:DARK,tease:'מתקשר הביתה מהמכולת.',story:'לחם, חלב, מים וקפה, והביתה.'},
  polite:{name:'נאדיה',f:true,hair:'scarf',cloth:'#5f7f78',tint:'#2b1d18',skin:1,shirt:CREAM,tease:'אומרת בוקר טוב לנהג.',story:'איחרה קצת, התנצלה, והבוקר נשאר טוב.'},
  about:{name:'סוהא',f:true,hair:'curly',tint:'#2b1d18',skin:2,shirt:WHITE,tease:'פגשה שכן חדש.',story:'סטודנטית, מכפר קטן. עכשיו גם השכנים יודעים.'},
  who:{name:'כמאל',f:false,hair:'short',tint:'#a9a49c',skin:2,shirt:SAGE,tease:'מברר בטלפון מי בא.',story:'הם בעבודה, אבל היא באה איתו.'},
  numbers:{name:'נור',f:true,hair:'long',tint:'#221816',skin:3,shirt:SAGE,tease:'שואלת מה השעה, ומתחילה לספור.',story:'ארבעה ועוד שניים. קבעו.'},
  no:{name:'סלים',f:false,hair:'beard',tint:'#221816',skin:3,shirt:WHITE,tease:'מחכה לאוטובוס שלא בא.',story:'אין אוטובוס, אין זמן, יש מונית.'},
  verbs:{name:'רים',f:true,hair:'bun',tint:'#7a4a2a',skin:0,shirt:DARK,tease:'לא בטוחה איפה לרדת.',story:'ירדה בתחנה הנכונה, ובבית חיכה אוכל.'},
  street:{name:'ג\'ורג\'',f:false,hair:'glasses',tint:'#4a2f20',skin:1,shirt:SAGE,tease:'עומד מאחורי הדלפק.',story:'חמישים, ארבעים, ושכח את הכסף הקטן.'},
  loud:{name:'פאדי',f:false,hair:'curly',tint:'#5a3b28',skin:1,shirt:CREAM,tease:'מדבר בטלפון בהתלהבות.',story:'מחכה לחבר כבר שעה, ועדיין אומר לו שהוא אוהב אותו.'},
  smalltalk:{name:'אום ח\'אלד',f:true,hair:'scarf',tint:'#2b1d18',skin:2,shirt:DARK,tease:'מחייכת ומתחילה לדבר איתך.',story:'פתחה בשיחה, ונתנה זמן לכל מילה.'},
  taxi:{name:'יוסף',f:false,hair:'mustache',tint:'#3b2a22',skin:0,shirt:WHITE,tease:'שואל לאן נוסעים.',story:'ישר, שמאלה, ועוצר בדיוק איפה שמבקשים.'},
  doctor:{name:'ד"ר נאדר',f:false,hair:'doctor',tint:'#c9c6c0',skin:4,shirt:WHITE,tease:'מרים את הראש ומחייך.',story:'שאל, הקשיב, ואיחל רפואה שלמה פעמיים.'},
  ...riders.people as Record<string,Person>,
};
