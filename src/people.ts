/** The passenger who carries each unit. Their face gains colour with every finished stop. */
export type Hair='short'|'long'|'cap'|'bun'|'beard'|'glasses'|'curly'|'scarf'|'mustache'|'doctor';
export type Person={name:string;f:boolean;hair:Hair;skin:number;shirt:string;tease:string;story:string};
export const PEOPLE:Record<string,Person>={
  basics:{name:'סאמי',f:false,hair:'short',skin:0,shirt:'var(--d)',tease:'מדבר בטלפון, קצר ולעניין.',story:'עונה בשתי מילים ומנתק. זה לא כעס, ככה הוא סוגר עניין.'},
  hello:{name:'מונא',f:true,hair:'long',skin:1,shirt:'var(--t5)',tease:'עונה לטלפון בקול רם.',story:'כל השיחה בקול רם, ורק כדי לשאול מה שלומו.'},
  where:{name:'רמי',f:false,hair:'cap',skin:4,shirt:'var(--t5)',tease:'שואלים אותו שוב איפה הוא.',story:'שואלים אותו איפה הוא, והתשובה תמיד זהה: באוטובוס, מגיע.'},
  time:{name:'לינא',f:true,hair:'bun',skin:3,shirt:'var(--m)',tease:'מסתכלת על השעון ועונה.',story:'חמש דקות, אולי עשר. מחכים לה בכל מקרה.'},
  family:{name:'ח\'אלד',f:false,hair:'beard',skin:2,shirt:'var(--t4)',tease:'גדול, עם קול עבה. מי על הקו?',story:'הקול העבה ביותר באוטובוס מדבר עם אמא.'},
  grocery:{name:'עומר',f:false,hair:'glasses',skin:1,shirt:'var(--d)',tease:'מתקשר הביתה מהמכולת.',story:'לחם, חלב, מים וקפה. וכמובן, הוא רעב.'},
  loud:{name:'פאדי',f:false,hair:'curly',skin:0,shirt:'var(--d)',tease:'צועק לתוך הטלפון. נשימה.',story:'צעק שעה על חבר שמאחר, וסיים ב"מת עליך".'},
  smalltalk:{name:'אום ח\'אלד',f:true,hair:'scarf',skin:3,shirt:'var(--d)',tease:'מחייכת ומתחילה לדבר איתך.',story:'השכנה לספסל. לאט לאט, היא אומרת, ואין בעיה.'},
  taxi:{name:'יוסף',f:false,hair:'mustache',skin:4,shirt:'#ffffff',tease:'נהג המונית מסתובב לאחור.',story:'לוקח לתחנה, קצת רחוק, ועוצר בדיוק איפה שמבקשים.'},
  doctor:{name:'ד"ר נאדר',f:false,hair:'doctor',skin:3,shirt:'#ffffff',tease:'מרים את הראש ומחייך.',story:'שואל אם יש חום וממתי, ומאחל רפואה שלמה פעמיים.'},
};
