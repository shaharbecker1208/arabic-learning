/** The passengers, one for each unit.
    They are people first: always in full colour, always with a name. Progress is shown around them, never on their skin.
    Skin tones run across the real range here and are not tied to a role or a mood. Clothes are never a skin colour. */
export type Hair='short'|'long'|'cap'|'bun'|'beard'|'glasses'|'curly'|'scarf'|'mustache'|'doctor';
export type Person={name:string;f:boolean;hair:Hair;tint:string;skin:number;shirt:string;tease:string;story:string};
const WHITE='#ffffff',DARK='#2f3b45',SAGE='#5f7f78',CREAM='#f3ead9';
export const PEOPLE:Record<string,Person>={
  basics:{name:'סאמי',f:false,hair:'short',tint:'#2b1d18',skin:1,shirt:DARK,tease:'בשיחת טלפון קצרה.',story:'סוגר עניין בשתי מילים: כן, יאללה.'},
  hello:{name:'מונא',f:true,hair:'long',tint:'#4a2f20',skin:2,shirt:WHITE,tease:'הטלפון שלה מצלצל.',story:'התקשרו אליה רק כדי לשאול מה שלומה.'},
  where:{name:'רמי',f:false,hair:'cap',tint:'#2b1d18',skin:3,shirt:WHITE,tease:'שואלים אותו איפה הוא.',story:'באוטובוס, בדרך, כבר מגיע.'},
  time:{name:'לינא',f:true,hair:'bun',tint:'#221816',skin:4,shirt:SAGE,tease:'מסתכלת על השעון ועונה.',story:'עוד כמה דקות והיא שם.'},
  family:{name:'ח\'אלד',f:false,hair:'beard',tint:'#3b2a22',skin:0,shirt:SAGE,tease:'עונה לטלפון ומחייך.',story:'שיחה עם אמא, לשמוע מה שלומה ומה שלום כולם.'},
  grocery:{name:'עומר',f:false,hair:'glasses',tint:'#c9c6c0',skin:2,shirt:DARK,tease:'מתקשר הביתה מהמכולת.',story:'לחם, חלב, מים וקפה, והביתה.'},
  loud:{name:'פאדי',f:false,hair:'curly',tint:'#5a3b28',skin:1,shirt:CREAM,tease:'מדבר בטלפון בהתלהבות.',story:'מחכה לחבר כבר שעה, ועדיין אומר לו "מת עליך".'},
  smalltalk:{name:'אום ח\'אלד',f:true,hair:'scarf',tint:'#2b1d18',skin:2,shirt:DARK,tease:'מחייכת ומתחילה לדבר איתך.',story:'פתחה בשיחה, ונתנה זמן לכל מילה.'},
  taxi:{name:'יוסף',f:false,hair:'mustache',tint:'#3b2a22',skin:0,shirt:WHITE,tease:'שואל לאן נוסעים.',story:'ישר, שמאלה, ועוצר בדיוק איפה שמבקשים.'},
  doctor:{name:'ד"ר נאדר',f:false,hair:'doctor',tint:'#c9c6c0',skin:4,shirt:WHITE,tease:'מרים את הראש ומחייך.',story:'שאל, הקשיב, ואיחל רפואה שלמה פעמיים.'},
};
