"""Run from the source folder with python server.py."""
from pathlib import Path
import sys,threading,os,asyncio
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/'.deps'))
import rag
import web_index as web
import uvicorn
from fastapi import FastAPI,HTTPException,Request
from fastapi.responses import FileResponse
from pydantic import BaseModel,Field
from contextlib import asynccontextmanager

def periodic(stop):
    while not stop.is_set():
        try:rag.rebuild()
        except Exception as exc:print("Index refresh failed",type(exc).__name__,flush=True)
        stop.wait(21600)

@asynccontextmanager
async def lifespan(app):
    stop=threading.Event()
    updater=threading.Thread(target=periodic,args=(stop,))
    updater.start()
    try:
        yield
    finally:
        # Do not let Python unload native libraries while embedding a new index.
        stop.set()
        await asyncio.to_thread(updater.join)
        with rag.llm_lock:
            if rag.llm is not None:
                rag.llm.close()
                rag.llm=None
app=FastAPI(lifespan=lifespan,docs_url=None,redoc_url=None,openapi_url=None)
class Search(BaseModel):
    q:str=Field(default='',max_length=200)
    kind:int=Field(default=0,ge=0,le=3)
    topics:list[str]=Field(default_factory=list,max_length=12)
    goals:list[str]=Field(default_factory=list,max_length=3)
    level:str=Field(default='',max_length=30)
    skills:list[str]=Field(default_factory=list,max_length=8)
slots=threading.BoundedSemaphore(3)
@app.get('/')
@app.get('/Orbit.html')
def home():
    return FileResponse(ROOT.parent/'Orbit.html',headers={'Cache-Control':'no-cache','Referrer-Policy':'no-referrer'})
@app.get('/api/status')
def status():
    return dict(indexed=len(rag.current[0]),updated=int(rag.indexed_at),directories=sum(n>0 for n in web.feed_counts.values()),brave=bool(os.getenv('BRAVE_SEARCH_API_KEY')))
@app.post('/api/search')
def search(body:Search,request:Request):
    if request.headers.get('sec-fetch-site')=='cross-site':raise HTTPException(403)
    if not slots.acquire(blocking=False):raise HTTPException(429)
    try:
        p=body.model_dump(exclude={'q','kind'})
        if any(len(s)>42 for s in p['topics']+p['skills']+p['goals']):raise HTTPException(422)
        query=web.clean(body.q)
        matches,mode=rag.retrieve(query,body.kind,p)
        try:highlight,question=rag.generate(query or ' '.join([p['level'],*p['goals'],*p['topics'],*p['skills']]),matches)
        except Exception as e:
            print('Generation unavailable',type(e).__name__,flush=True)
            highlight,question=None,''
        return dict(matches=matches,highlight=highlight,question=question,web=mode,**status())
    finally:slots.release()
if __name__=='__main__':
    uvicorn.run(app,host='0.0.0.0',port=3000,access_log=False)
