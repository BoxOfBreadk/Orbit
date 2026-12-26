"""Bounded discovery from published directories and provider sitemaps."""
import concurrent.futures as futures
import datetime as dt
import hashlib, json, os, re, threading, time
from pathlib import Path
from urllib.parse import urlsplit, urljoin, unquote
from urllib.robotparser import RobotFileParser
import httpx
from lxml import html, etree

BASE=Path(__file__).resolve().parent
CACHE=BASE/'.cache'
CACHE.mkdir(exist_ok=True)
SEEDS=json.loads((BASE/'sources.json').read_text())
EXTRA=[
 (1,'NIH Undergraduate Scholarship Program','https://www.training.nih.gov/research-training/pb/ugsp/','biomedical health research financial aid'),
 (1,'World Bank Scholarships Program','https://www.worldbank.org/en/programs/scholarships','international development graduate economics'),
 (1,'DAAD Scholarships','https://www.daad.de/en/studying-in-germany/scholarships/','international study Germany'),
 (1,'Chevening Scholarships','https://www.chevening.org/scholarships/','international study UK masters'),
 (1,'Rhodes Scholarship','https://www.rhodeshouse.ox.ac.uk/scholarships/the-rhodes-scholarship/','graduate Oxford international'),
 (1,'National Merit Scholarship Program','https://www.nationalmerit.org/s/1758/start.aspx?sid=1758&gid=2&pgid=1876','PSAT high school'),
 (2,'UNICEF Internships','https://www.unicef.org/careers/internships','international development education health'),
 (2,'CERN Summer Student Programme','https://home.cern/summer-student-programme','international Switzerland science engineering physics'),
 (2,'JPL Internships','https://www.jpl.nasa.gov/edu/internships/','engineering robotics space research'),
 (2,'OECD Internship Programme','https://www.oecd.org/en/about/careers/internships.html','international economics policy students'),
 (2,'ESA Student Internships','https://www.esa.int/About_Us/Careers_at_ESA/Student_Internships2','space science engineering europe'),
 (2,'Microsoft University Internships','https://careers.microsoft.com/v2/global/en/universityinternship','computer science software engineering programming'),
 (2,'Google Student Careers','https://www.google.com/about/careers/applications/students/','internships computer science software engineering'),
 (2,'NIST Summer High School Intern Program','https://www.nist.gov/iaao/academic-affairs-office/summer-high-school-intern-program','science research engineering'),
 (2,'NOAA Student Opportunities','https://www.noaa.gov/education/opportunities/students','marine biology climate research science'),
 (3,'CS50 Introduction to Programming with Python','https://cs50.harvard.edu/python/','beginner free course coding'),
 (3,'CS50 Introduction to Artificial Intelligence with Python','https://cs50.harvard.edu/ai/','machine learning free coding course'),
 (3,'Introduction to Machine Learning','https://developers.google.com/machine-learning/crash-course','AI programming free course'),
 (3,'Python Tutorial','https://docs.python.org/3/tutorial/','programming free coding guide'),
 (3,'Learn Web Development','https://developer.mozilla.org/en-US/docs/Learn_web_development','html css javascript programming free coding website'),
 (3,'freeCodeCamp Curriculum','https://www.freecodecamp.org/learn/','web design programming free courses'),
 (3,'MIT Introduction to Computer Science and Programming in Python','https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/','coding free course beginner')
]
FEEDS=[
 (1,'https://www.scholarships.com/scholarshipsitemap.xml','/scholarships/'),
 (1,'https://scholarshipamerica.org/scholarship-sitemap.xml','/scholarship/'),
 (1,'https://scholarshipamerica.org/scholarship-sitemap2.xml','/scholarship/'),
 (2,'https://internships.si.edu/opportunities','/opportunity/'),
 (2,'https://www.loc.gov/internships-and-fellowships/','/item/internships/'),
 (2,'https://www.metmuseum.org/opportunities/internships','/opportunities/internships/'),
 (3,'https://ocw.mit.edu/sitemap.xml','/courses/'),
 (3,'https://harvardonline.harvard.edu/sitemap.xml','/course/'),
 (3,'https://www.open.edu/openlearn/free-courses/full-catalogue','/openlearn/')
]
def host(url):
    return urlsplit(url).hostname or ''
ALLOWED={host(x['url']) for x in SEEDS}|{host(x[2]) for x in EXTRA}|{host(x[1]) for x in FEEDS}
ALLOWED|={'www.harvardonline.harvard.edu','www.scholarshipamerica.org','careers.google.com','scholarshipamerica.org','www.noaa.gov','www.google.com','www.nsf.gov','www.energy.gov','www.amgen.com','www.collegeboard.org','www.nationalacademies.org','www.nps.gov','www.usajobs.gov','www.un.org','www.who.int','www.edx.org','www.coursera.org','www.khanacademy.org','www.ox.ac.uk','www.cam.ac.uk','www.canada.ca','www.gov.uk','www.usa.gov','www.apprenticeship.gov','www.imf.org','www.siemens-foundation.org','www.societyforscience.org','www.questbridge.org','www.aauw.org','www.ed.gov','www.hsf.net','www.aises.org','www.regeneron.com'}
def trusted(url):
    try:
        u=urlsplit(url)
        return u.scheme=='https' and u.netloc in ALLOWED and not re.search(r'[\\\x00-\x20]',url) and len(url)<500
    except ValueError:
        return False
def clean(text):
    return ' '.join(text.split())
def item(kind,title,url,context='',id=None):
    return dict(kind=kind,title=clean(title)[:150],url=url.split('#')[0].rstrip('/'),context=clean(context)[:220],id=id)
base=[item(x['type'],x['title'],x['url'],' '.join([x['level'],x['org'],*x['topics']]),x['id']) for x in SEEDS]
base+=[item(*x) for x in EXTRA]
locks={h:threading.Lock() for h in ALLOWED}
last={}
robots={}
client=httpx.Client(timeout=httpx.Timeout(5,connect=3),headers={'User-Agent':'OrbitStudent/1.0 (educational opportunity index)'})
def read_url(url,max_bytes):
    if not trusted(url):raise ValueError('Origin')
    with client.stream('GET',url) as resp:
        if resp.is_redirect:return None,urljoin(url,resp.headers['location'])
        if resp.status_code in [404,410] and url.endswith('/robots.txt'):return b'',None
        resp.raise_for_status()
        mime=resp.headers.get('content-type','').lower()
        if not any(x in mime for x in ['html','text/','xml','octet-stream']):raise ValueError('Format')
        out=bytearray()
        for block in resp.iter_bytes():
            out.extend(block)
            if len(out)>max_bytes:raise ValueError('Size limit')
        return bytes(out),None

def get(url,ttl=10800):
    if not trusted(url):raise ValueError('Unknown site')
    path=CACHE/hashlib.sha256(url.encode()).hexdigest()
    if path.exists() and time.time()-path.stat().st_mtime<ttl:
        return path.read_bytes(),path.stat().st_mtime
    cur=url
    for _ in range(5):
        if not trusted(cur):raise ValueError('Redirect outside trusted sites')
        h=host(cur)
        with locks[h]:
            if h not in robots or time.time()-robots[h][0]>86400:
                robot='https://'+h+'/robots.txt'
                for _ in range(4):
                    body,nxt=read_url(robot,900000)
                    if not nxt:break
                    robot=nxt
                if body is None:raise ValueError('robots redirect')
                policy=body.decode(errors='ignore')
                rules=RobotFileParser()
                if re.search(r'(?im)^content-signal:.*(?:ai-input|search)=no',policy):raise ValueError('No indexing')
                rules.parse(policy.splitlines())
                robots[h]=(time.time(),rules)
            rules=robots[h][1]
            if not rules.can_fetch('OrbitStudent',cur):raise ValueError('Disallowed')
            delay=max(.4,rules.crawl_delay('OrbitStudent') or 0)
            if delay>8:raise ValueError('Long crawl delay')
            time.sleep(max(0,last.get(h,0)+delay-time.monotonic()))
            last[h]=time.monotonic()
            body,nxt=read_url(cur,5000000)
        if not nxt:
            temp=path.with_suffix('.'+str(threading.get_ident()))
            temp.write_bytes(body);temp.replace(path)
            return body,path.stat().st_mtime
        cur=nxt
    raise ValueError('Redirect limit')

def feed(spec):
    kind,url,prefix=spec
    raw,_=get(url,21600)
    if url.endswith('.xml'):
        xml=etree.fromstring(raw,etree.XMLParser(resolve_entities=False,no_network=True))
        links=[(el.text or '','') for el in xml.findall('.//{*}loc')]
    else:
        links=[(urljoin(url,a.get('href')),clean(a.text_content())) for a in html.fromstring(raw).xpath('//a[@href]')]
    out=[]
    for link,label in links:
        if not trusted(link) or not urlsplit(link).path.startswith(prefix):continue
        if 'ocw.mit.edu' in link:
            if not link.endswith('/sitemap.xml'):continue
            link=link.removesuffix('sitemap.xml')
        if 'www.open.edu' in link and '/content-section-' not in link:continue
        slug=unquote(urlsplit(link).path.strip('/').split('/')[-1])
        if not label:label=slug.replace('-',' ').title()
        if kind==2 and (not re.search('intern|student|summer|junior fellows',label,re.I) or re.search('20(?:1[0-9]|2[0-5])',label)):continue
        if len(label)<6 or re.search('sweepstakes|lottery|casino|betting|poker|vape|tobacco|winery|brewery|cannabis|alcohol',label,re.I):continue
        out.append(item(kind,label,link,host(url)))
    return out

entries=base
feed_counts={}
loaded=0
refresh_lock=threading.Lock()
def refresh():
    global entries,loaded,feed_counts
    if not refresh_lock.acquire(False):return
    try:
        table={x['url']:x for x in base}
        stats={}
        with futures.ThreadPoolExecutor(6) as pool:
            jobs={pool.submit(feed,f):f[1] for f in FEEDS}
            for job in futures.as_completed(jobs):
                key=jobs[job]
                try:
                    count=len(table)
                    for x in job.result():table.setdefault(x['url'],x)
                    stats[key]=len(table)-count
                except Exception as e:
                    stats[key]=0
                    print('Index unavailable',key,type(e).__name__,flush=True)
        entries=list(table.values());feed_counts=stats;loaded=time.time()
    finally:refresh_lock.release()

def optional_web(question,kind):
    # Send only an explicit search string, never a profile, to the optional API.
    key=os.getenv('BRAVE_SEARCH_API_KEY')
    if not key or not question:return [],'off'
    try:
        r=httpx.get('https://api.search.brave.com/res/v1/web/search',headers={'X-Subscription-Token':key},params={'q':question+' '+['student scholarships internships courses','scholarship','internship','course tutorial'][kind],'count':20,'safesearch':'strict'},timeout=5)
        r.raise_for_status()
        out=[]
        for result in r.json()['web']['results']:
            url=result['url']
            if not trusted(url):continue
            title=result['title']
            t=title.lower()+' '+url.lower()
            k=1 if 'scholarship' in t else 2 if 'internship' in t else 3 if re.search(r'course|learn|tutorial|curriculum',t) else 0
            if k and (not kind or k==kind):out.append(item(k,title,url,host(url)))
        return out,'ok'
    except Exception:return [],'unavailable'

if __name__=='__main__':
    refresh()
    print(len(entries),feed_counts)
