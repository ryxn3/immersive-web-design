import sys,re,glob,os
P=sys.argv[1]; n=len(glob.glob(P+'/assets/environments/*-data.webp')) or len(glob.glob(P+'/assets/environments/*-thumb.webp'))
for f in ['SKILL.md','references/environments.md','assets/environments.js','assets/templates/environments.html','README.md']:
    s=open(P+'/'+f,encoding='utf8').read(); t=re.sub(r'\b\d+ (places|environments)\b',lambda m:f'{n} {m[1]}',s)
    if s!=t: open(P+'/'+f,'w',encoding='utf8',newline='\n').write(t); print(f)
print(n)
