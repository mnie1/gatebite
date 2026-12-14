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
    proc=subprocess.Popen([sys.argv[1],'tunnel','--no-autoupdate','--protocol','http2','--url','http://127.0.0.1:8789'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    try:
        def read():
            for line in proc.stdout:
                m=re.search(r'https://([a-z0-9-]+)\.trycloudflare\.com',line)
                if m and m[1]!='api' and not hosts:hosts.append(m[1]);print('Cloudflare address assigned.')
                if 'Registered tunnel connection' in line:print('Cloudflare connected.')
                if 'ERR ' in line or 'failed to request' in line:print(line[:190])
        hosts=[]
        threading.Thread(target=read,daemon=True).start()
        def probe(base):
            body=json.dumps(dict(q='Iced latte',items=['Cold brew','Iced latte']))
            cmd=['/usr/bin/curl','-sS','--max-time','50','--config','-','-H','Origin: '+origin,'-H','Content-Type: application/json','--data-binary',body,'-w','\n%{http_code}',base+'/rank']
            res=subprocess.run(cmd,input='header = "X-Class: '+token+'"\n',capture_output=True,text=True)
            if res.returncode:
                print('Network error:',res.stderr.strip()[:160]);return False
            raw,_,status=res.stdout.rpartition('\n')
            if status!='200':
                print('Gateway HTTP',status,raw[:60]);return False
            try:
                result=json.loads(raw)
                return result.get('model')==MODEL and result.get('index') in (0,1,-1)
            except ValueError:return False
        if not probe('http://127.0.0.1:8789'):raise SystemExit('Local model test failed.')
        print('Local Ollama OK. Checking public route...')
        for attempt in range(30):
            if proc.poll() is not None:break
            time.sleep(3)
            if not hosts:
                if attempt==5:print('Still waiting for tunnel address.')
                continue
            if probe('https://'+hosts[0]+'.trycloudflare.com'):break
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
