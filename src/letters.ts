import {half,UNITS,WORDS,type Item,type Sent,type Unit} from './content.ts';
/** The Arabic letters, in the order they are taught: first the ones that open many of the words already known by ear. */
export type Letter={c:string;/** How it is written in this site's Hebrew. Each one is different, so it can be an answer. */he:string;name:string;tip:string;/** Does not hold on to the letter after it. */alone?:boolean};
export const LETTERS:Letter[]=[
  {c:'ا',he:'אָא',name:'אליף',alone:true,tip:'קו אחד, כמו א\'. לפעמים יושב מעליו או מתחתיו סימן קטן: أ إ. הוא רק אומר שהמילה מתחילה כאן.'},
  {c:'ل',he:'ל',name:'לאם',tip:'כמו אליף עם זנב. כשהיא פוגשת אליף, שתיהן נקשרות לצורה אחת: لا.'},
  {c:'ب',he:'בּ',name:'בא',tip:'סירה עם נקודה אחת מתחת.'},
  {c:'ن',he:'נ',name:'נון',tip:'נקודה אחת מלמעלה.'},
  {c:'ت',he:'ת',name:'תא',tip:'אותה סירה, ושתי נקודות מלמעלה.'},
  {c:'ي',he:'י',name:'יא',tip:'שתי נקודות מתחת. גם י\' של "יוֹם" וגם "אִי" ארוכה.'},
  {c:'م',he:'מ',name:'מים',tip:'עיגול קטן על השורה.'},
  {c:'و',he:'ו',name:'ואו',alone:true,tip:'גם ו\' וגם "אוּ" או "אוֹ". כשהיא לבדה לפני מילה, זו ו\' החיבור.'},
  {c:'ه',he:'ה',name:'הא',tip:'משתנה הכי הרבה: בהתחלה שתי לולאות, בסוף עיגול.'},
  {c:'ة',he:'־ָה בסוף מילה',name:'תא מרבוטה',alone:true,tip:'מופיעה רק בסוף מילה, לרוב בנקבה. נשמעת "אַ" או "אֶ".'},
  {c:'س',he:'ס',name:'סין',tip:'שלוש שיניים, בלי נקודות.'},
  {c:'ش',he:'שׁ',name:'שין',tip:'אותן שלוש שיניים, ושלוש נקודות מלמעלה.'},
  {c:'ر',he:'ר',name:'רא',alone:true,tip:'יורדת מתחת לשורה, בלי נקודה.'},
  {c:'د',he:'ד',name:'דאל',alone:true,tip:'נשארת על השורה, עם פינה.'},
  {c:'ك',he:'כּ',name:'כאף',tip:'בסוף מילה יש בתוכה סימן קטן.'},
  {c:'ع',he:'ע',name:'עין',tip:'בהתחלה פתוחה כמו פה, באמצע נסגרת.'},
  {c:'ح',he:'ח',name:'חא',tip:'בלי נקודה. עמוקה, מהגרון.'},
  {c:'خ',he:'ח\'',name:'ח\'א',tip:'אותה צורה, ונקודה מלמעלה. כמו כ\' ב"אוכל".'},
  {c:'ج',he:'ג\'',name:'ג\'ים',tip:'אותה צורה, ונקודה מתחת.'},
  {c:'ف',he:'פ',name:'פא',tip:'עיגול עם נקודה אחת מלמעלה. תמיד רפה.'},
  {c:'ق',he:'ק',name:'קאף',tip:'עיגול עם שתי נקודות. כותבים אותה תמיד, גם כשבעיר היא נעלמת.'},
  {c:'ص',he:'ס כבדה',name:'סאד',tip:'לולאה שטוחה ואחריה שן. ס\' עם פה מלא.'},
  {c:'ض',he:'ד כבדה',name:'דאד',tip:'כמו סאד, עם נקודה. ד\' עם פה מלא.'},
  {c:'ط',he:'ט',name:'טא',tip:'לולאה עם מקל. ט\' עם פה מלא.'},
  {c:'ظ',he:'ט\'',name:'ט\'א',tip:'כמו טא, עם נקודה. בעיר נשמעת לרוב ד\' או ז\' כבדה.'},
  {c:'ز',he:'ז',name:'זאי',alone:true,tip:'כמו רא, עם נקודה.'},
  {c:'غ',he:'ע\'',name:'ע\'ין',tip:'כמו עין, עם נקודה. קרובה לר\' ישראלית.'},
  {c:'ذ',he:'ד\'',name:'ד\'אל',alone:true,tip:'כמו דאל, עם נקודה. בעיר נשמעת לרוב ד\' או ז\'.'},
  {c:'ث',he:'ת\'',name:'ת\'א',tip:'שלוש נקודות על הסירה. בעיר נשמעת לרוב ת\', ופוגשים אותה בעיקר בשלטים.'},
  {c:'ى',he:'אַא בסוף מילה',name:'אליף מקסורה',alone:true,tip:'נראית כמו יא בלי נקודות. מופיעה רק בסוף, ונשמעת "אַא".'},
  {c:'ء',he:'עצירה קצרה',name:'המזה',alone:true,tip:'עצירה קטנה בגרון. לפעמים היא יושבת על ו\': ؤ.'},
];
const OF=new Map(LETTERS.map(l=>[l.c,l]));
export const letter=(c:string)=>OF.get(c)!;
/** Letters that look alike, so telling them apart is the exercise. */
const ALIKE=['بنتيث','حخج','سش','صض','طظ','عغ','رز','دذ','فقو','هة','ال','يى','كل','مه'];
export const alike=(c:string)=>[...new Set(ALIKE.filter(g=>g.includes(c)).flatMap(g=>[...g]))].filter(x=>x!==c);
/** The shapes a letter takes inside a word. The joiner makes the browser draw the connected form. */
const J='\u200d';
export const shapes=(l:Letter):[string,string][]=>l.c==='ء'?[]:l.c==='ة'||l.c==='ى'?[['בסוף',J+l.c]]:l.alone?[['בהתחלה',l.c],['אחרי אות אחרת',J+l.c]]:[['בהתחלה',l.c+J],['באמצע',J+l.c+J],['בסוף',J+l.c]];
/** The letters a text is made of. */
export const spelt=(ar:string)=>new Set(ar.replace(/[أإآ]/g,'ا').replace(/ؤ/g,'وء').replace(/[^\u0621-\u064a]/g,''));
export const can=(ar:string,have:Set<string>)=>[...spelt(ar)].every(c=>have.has(c));
/** A whole sentence in Arabic script. "And" holds on to the word after it. */
export const inArabic=(s:Sent)=>s.t.map(t=>(t.ar??WORDS.get(t.w!)!.forms.find(f=>f.he===t.he)!.ar)+(t.p??'').replace(/,/g,'،').replace(/\?/g,'؟')).join(' ').replace(/(^| )و /g,'$1و');
/** The words that were met before the end of this lesson. */
export const metBy=(u:Unit,stop:number,seen:(id:string)=>boolean):Item[]=>UNITS.flatMap(x=>x===u?(stop?x.words:x.words.slice(0,half(x))):x.words.filter(w=>seen(w.id)));
