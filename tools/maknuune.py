import re,glob,json,sys
# Usage: maknuune.py SRC. Maknuune -> [caphi, pos, gloss]
out=[]
for f in glob.glob(sys.argv[1]+'/maknuune_lexicon/maknuune_dict/letter_sections/*.tex'):
    for line in open(f):
        if 'texttt{/' not in line: continue
        g=re.findall(r'\\textbf\{\d+\.\}~([^\\]+)',line)
        for m in re.finditer(r'\\foreignlanguage\{arabic\}\{([^}]*)\}\}\\ \{\\color\{gray\}\\texttt\{/\\sffamily (.*?)/\}\\color\{black\}\}(?:\\ \\textsc\{([^}]*)\})?',line):
            c=re.sub(r'\{\\sffamily |[{}\\ ]','',m[2])
            out.append([m[1],c,(m[3] or '').replace('\\textunderscore ','_'),'; '.join(g)[:140]])
json.dump(out,open(sys.argv[1]+'/mk.json','w'),ensure_ascii=False);print(len(out))
