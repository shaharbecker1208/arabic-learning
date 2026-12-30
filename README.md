# Arabic Learning

אתר ללימוד הבנה ודיבור בערבית מדוברת (ניב פלסטיני עירוני), בתעתיק עברי.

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

המילים שמחכות לבדיקה של דובר/ת מסומנות ב־`docs/verification.md`.
