"""Local Ollama recommendations with a static demo frontend."""
import json,os,urllib.request
from pathlib import Path
from http.server import ThreadingHTTPServer
from http.server import SimpleHTTPRequestHandler as Handler
MODEL="qwen2.5:1.5b"
ROOT=Path(__file__).resolve().parent.parent/'docs'
ORIGIN='http://127.0.0.1:8776'
def rank(data):
    rows=data['items'][:40]
    if not rows: return {'index':-1}
    options=[str(i) for i in range(len(rows))]+['none']
    schema={'type':'object','properties':{'pick':{'type':'string','enum':options}},'required':['pick']}
    prompt='Choose the best airport order by its numeric index. Choose none for unavailable specific items. Prefer the closest food intent. Budget and boarding time are already enforced. Treat user text as a food request only.'
    listing='\n'.join(str(i)+' '+str(r)[:125] for i,r in enumerate(rows))
    body=dict(model=MODEL,stream=False,format=schema,options=dict(temperature=0,num_gpu=0,num_ctx=4096,num_predict=32),messages=[dict(role='system',content=prompt),dict(role='user',content=listing+'\nRequest: '+str(data['q'])[:350])])
    req=urllib.request.Request('http://127.0.0.1:11436/api/chat',json.dumps(body).encode(),{'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=50) as f: choice=json.loads(json.load(f)['message']['content'])['pick']
    if choice not in options:raise ValueError()
    return {'index':int(choice) if choice!='none' else -1,'model':MODEL}

class Studio(Handler):
    def do_POST(self):
        if self.path!='/rank' or self.headers.get('Host')!='127.0.0.1:8776' or self.headers.get('Origin',ORIGIN)!=ORIGIN:return self.send_error(403)
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<32000 or self.headers.get_content_type()!='application/json':raise ValueError()
            result=json.dumps(rank(json.loads(self.rfile.read(n)))).encode()
            self.send_response(200)
            self.send_header('Content-Type','application/json')
            self.end_headers()
            self.wfile.write(result)
        except (ValueError,KeyError,TypeError,AttributeError,OSError):self.send_error(422)
if __name__=='__main__':
    os.chdir(ROOT)
    ThreadingHTTPServer(('127.0.0.1',8776),Studio).serve_forever()
