# שו קאל?

**ללמוד להבין את השיחה שליד המושב באוטובוס.** קורס לערבית מדוברת (ניב פלסטיני עירוני) למי שמתחילים מאפס, בתעתיק עברי ובלי ללמוד אותיות.

**[לאתר](https://arabic-learning-here.vercel.app/)** · חינם, בלי הרשמה · נוצר ע"י [שחר בקר](https://www.linkedin.com/in/shahar-becker/)

![ארבעה מסכים: משחק הקשבה, מילה חדשה, מפת קו 1 ומסך הבית](docs/screens.png)

## איך זה עובד
- **עולים על קו ומכירים נוסעים.** כרגע 19 נוסעים ו־204 מילים. לכל נוסע יש מילים, משפטים, תרגול דיבור ושיחה שלמה.
- **להקשיב בקצב אמיתי.** בקווים 1 ו־2 כל נוסע מסיים במשחק: שיחה שלא עוצרת, ומילים שצריך לתפוס תוך כדי. בסוף הקו יש תחנה מרכזית שבה כולם מדברים יחד.
- **חזרה קצרה.** מילים חוזרות במרווחים שהולכים וגדלים, עד 12 בכל סיבוב.
- **זכר ונקבה, עיר וכפר.** רואים ושומעים את הצורות השונות של אותה מילה.

## מה חשוב לדעת
התוכן נבדק מול מילון ורשימת שכיחויות של הניב, אבל **עוד לא עבר דובר או דוברת ילידיים**. ההקלטות ממוחשבות. מצאתם טעות? אשמח ל־issue.

## להרצה
React, TypeScript ו־Vite. Supabase לשמירת התקדמות בין מכשירים (לא חובה).

- `npm install && npm run dev` להרצה, `npm test` לבדיקות, `npm run build` לבנייה.
- משתני סביבה: `.env.production` (ערכים ציבוריים) ו־`.env.example`. בלעדיהם האתר עובד עם שמירה בדפדפן בלבד.
- מסד הנתונים: `supabase/migrations/`.

## תוכן והקלטות
`tools/content.py` הוא המקור היחיד לתוכן. כל מילה נכתבת פעם אחת בכתיב פונטי (`tools/phon.py`), וממנו נוצרים התעתיק העברי וההקלטה.

0. `python tools/maknuune.py SRC` ממיר את מאגר Maknuune ל־`mk.json`.
1. `python tools/build.py SRC` יוצר את `src/content.json` ואת `docs/verification.md`. `SRC` מכיל את Maknuune (`mk.json`) ואת רשימת השכיחויות של Tfaddalu.
2. `python tools/tts.py ar_JO-SA_dii-high.onnx ar_JO-SA_miro_V2-high.onnx 0/1` יוצר הקלטות חסרות (דורש `piper-tts`, `ffmpeg`).

## מקורות
- Maknuune: A Large Open Palestinian Arabic Lexicon (WANLP 2022). לאימות בלבד.
- Tfaddalu, "Palestinian Arabic word frequency list", 2026, CC BY 4.0. לאימות בלבד.
- קול: `dii` (אישה) ו־`miro_V2` (גבר), OpenVoiceOS / TigreGotico. ההקלטות ב־CC BY-NC-SA 4.0: **לא לשימוש מסחרי**.

רישיון ההקלטות חל על `public/audio`.

המילים שמחכות לבדיקה של דובר/ת מסומנות ב־`docs/verification.md`.
