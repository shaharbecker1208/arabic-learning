# ההקלטות החדשות, בדרך לאתר
הקולות ששחר בחרה: Sulafat (אישה) ו־Charon (גבר), ולדוברים שניים Kore ו־Achird. שם כל קובץ הוא המפתח שלו ב־`tools/audio.json`.

1. `WHISPER=…/small- python tools/recall.py recordings 100 MODEL,MODEL` מקליט את מה שחסר. המסלול החינמי נותן מעט בקשות ביום, ומתאפס ב־08:00 UTC.
2. `python tools/ear.py recordings 0/4` (וגם 1/4, 2/4, 3/4) מקשיב ונותן ציון. `python tools/better.py list` רושם את החלשים, `tools/recall.py recordings/again 60 MODELS` מקליט אותם שוב, ו־`python tools/better.py keep` שומר את הטוב מביניהם.
3. כשכל הקטעים של הקורס הקיים מוכנים: להעתיק ל־`public/audio`, להעלות את מספר `elkhat-audio` ב־`public/sw.js`, ולהריץ `tools/build.py`. נוסע עולה לאתר רק כשכל הקטעים שלו מוקלטים.
