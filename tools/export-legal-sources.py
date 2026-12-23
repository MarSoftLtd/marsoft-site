from pathlib import Path
from html.parser import HTMLParser
import json,re,html

class Plain(HTMLParser):
    def __init__(self):super().__init__();self.parts=[];self.skip=0
    def handle_starttag(self,tag,attrs):
        if tag in ('style','script'):self.skip+=1
        if tag in ('p','h1','h2','h3','li','br','section'):self.parts.append('\n')
    def handle_endtag(self,tag):
        if tag in ('style','script'):self.skip=max(0,self.skip-1)
        if tag in ('p','h1','h2','h3','li'):self.parts.append('\n')
    def handle_data(self,data):
        if not self.skip:self.parts.append(data)
def plain(text):
    p=Plain();p.feed(text);return re.sub(r'\n[ \t]*\n+', '\n\n', ''.join(p.parts)).strip()
root=Path('C:/Users/mstupu/ANDROID_PROJECTS')
docs={}
vita=Path('artifacts/legal-audit/vitaguard-source.html').read_text(encoding='utf8')
docs['vitaguard']={lang:plain(re.search(r'<article id="'+lang+r'"[\s\S]*?</article>',vita).group()) for lang in ('ro','en')}
docs['timeguard']={'en':Path('artifacts/legal-audit/timeguard-plain.txt').read_text(encoding='utf8'),'localEn':(root/'TimeGuard/TimeGuard_Privacy_Policy.md').read_text(encoding='utf8')}
docs['memoriai']={'en':Path('artifacts/legal-audit/shared-plain.txt').read_text(encoding='utf8')}
for key,project,filename in [('calendar-ortodox','CALENDAR_ORTODOX','privacy.html'),('calendar-simplu','CalendarOrtodoxSimplu','privacy_policy_calendar_ortodox_simplu.html')]:
    docs[key]={'ro':plain((root/project/'app/src/main/assets'/filename).read_text(encoding='utf8'))}
for key,project in [('radio-style','Radio_stil'),('sleep-tight-baby','Lullaby')]:
    docs[key]={}
    for lang,folder in [('en','values'),('ro','values-ro')]:
        source=root/project/f'app/src/main/res/{folder}/strings.xml'
        if source.exists():
            match=re.search(r'<string name="privacy">([\s\S]*?)</string>',source.read_text(encoding='utf8'))
            if match:docs[key][lang]=plain(html.unescape(match.group(1)).replace('\\n','\n').replace('\\t',' '))
Path('references/privacy-policy-history.json').write_text(json.dumps(docs,ensure_ascii=False,indent=2),encoding='utf8')
print('Exported existing policy documents without changing their claims.')
