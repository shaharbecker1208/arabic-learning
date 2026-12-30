/** What is outside the window, by the learner's own clock. The rain is made up: some winter days have it. No location, no forecast. */
export type Part='morning'|'day'|'evening'|'night';
export type Ride={part:Part;rain:boolean};
export function ride(d=new Date()):Ride{
  const h=d.getHours(),m=d.getMonth(),part:Part=h<5||h>=20?'night':h<10?'morning':h<16?'day':'evening';
  return {part,rain:(m>=10||m<3)&&(d.getDate()*7+m*3)%4===0};
}
/** Dry on purpose: a remark from the next seat, never applause, and never at anyone's expense. */
export const outside=({part,rain}:Ride)=>rain?'גשם. מישהו שכח מטרייה פתוחה.':{morning:'בוקר. עוד אין מי שמדבר.',day:'צהריים. המזגן עובד, לפעמים.',evening:'פקק. יש זמן לעוד שיעור.',night:'קו לילה. יש מקום לשבת.'}[part];
const RUN:Record<number,string>={3:'שלוש ברצף. שמנו לב.',5:'חמש. זה כבר לא מזל.',8:'שמונה. הנהג עוד לא התרשם.',10:'עשר. הנהג הציץ במראה.',15:'חמש עשרה. התחנה כבר עברה.'};
export const right=(run:number,i:number)=>RUN[run]??['נכון.','כן.','בדיוק.','מדויק.'][i%4];
export const between=['הנסיעה נמשכת. גם הפקק.','מישהו לחץ על עצור וזה לא עצר.','המזגן מכוון על מישהו אחר.','כמעט הגענו. לפי הנהג.'];
export const summed=(right:number,total:number)=>!total?'':right===total?'בלי טעויות. נעבור הלאה כאילו כלום.':right/total>=.7?'רוב המילים ירדו בתחנה הנכונה.':'היו עיכובים. קורה בכל קו.';
