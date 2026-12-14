import collections,threading,secrets,json,time,re,sys,subprocess,urllib.request
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from service import rank,MODEL
origin='https://mnie1.github.io'
token=secrets.token_urlsafe(24)
slots=threading.BoundedSemaphore(4)
lock=threading.Lock()
times=collections.deque()
class Gateway(BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(10)
    def log_message(self,*args):pass
    def reply(self,status,obj=None):
        out=json.dumps(obj).encode() if obj else b''
        self.send_response(status)
        self.send_header('Access-Control-Allow-Origin',origin)
        self.send_header('Access-Control-Allow-Methods','POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers','Content-Type, X-Class')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Type','application/json')
        self.send_header('Content-Length',str(len(out)))
        self.end_headers()
        self.wfile.write(out)
    def allowed(self):
        return self.path=='/rank' and self.headers.get('Origin')==origin
    def do_OPTIONS(self):self.reply(204 if self.allowed() else 403)
    def do_POST(self):
        if not self.allowed() or not secrets.compare_digest(token.encode(),self.headers.get('X-Class','').encode()):return self.reply(403)
        if not slots.acquire(False):return self.reply(429)
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=16000 or self.headers.get_content_type()!='application/json':return self.reply(400)
            d=json.loads(self.rfile.read(n))
            if not isinstance(d,dict) or set(d)!={'q','items'} or not isinstance(d['q'],str) or not 0<len(d['q'])<=500 or not isinstance(d['items'],list) or not 1<=len(d['items'])<=36 or not all(isinstance(s,str) and len(s)<=240 for s in d['items']):return self.reply(400)
            with lock:
                now=time.monotonic()
                while times and now-times[0]>60:times.popleft()
                if len(times)>=24:return self.reply(429)
                times.append(now)
            self.reply(200,rank(d))
        except (ValueError,TypeError,KeyError):self.reply(400)
        except OSError:self.reply(503)
        finally:slots.release()
def main():
    server=ThreadingHTTPServer(('127.0.0.1',8789),Gateway)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    proc=subprocess.Popen([sys.argv[1],'tunnel','--no-autoupdate','--url','http://127.0.0.1:8789'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    try:
        def read():
            for line in proc.stdout:
                m=re.search(r'https://([a-z0-9-]+)\.trycloudflare\.com',line)
                if m and not hosts:hosts.append(m[1])
                if 'ERR ' in line or 'failed to request' in line:print(line[:190])
        hosts=[]
        threading.Thread(target=read,daemon=True).start()
        for _ in range(25):
            if proc.poll() is not None:break
            time.sleep(2)
            if not hosts:continue
            req=urllib.request.Request('https://'+hosts[0]+'.trycloudflare.com/rank',json.dumps(dict(q='Iced latte',items=['Iced latte | Cafe | $6 | 9 min'])).encode(),{'Origin':origin,'X-Class':token,'Content-Type':'application/json'})
            try:
                with urllib.request.urlopen(req,timeout=25) as r:result=json.load(r)
                if result.get('model')==MODEL and result.get('index')==0:break
            except (ValueError,OSError):continue
        else:raise SystemExit('Public test failed. Use Start.command for the local demo.')
        if proc.poll() is not None:raise SystemExit('Tunnel stopped. Use Start.command for the local demo.')
        url=origin+'/gatebite/#class='+hosts[0]+'.'+token
        print('Live for up to 3 hours. Keep this window open. Control-C ends sharing.\n'+url)
        subprocess.run(['open',url])
        try:proc.wait(timeout=10800)
        except subprocess.TimeoutExpired:return
    finally:
        if proc.poll() is None:proc.terminate()
        server.shutdown()
if __name__=='__main__':
    try:main()
    except KeyboardInterrupt:pass
