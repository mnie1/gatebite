import classroom as c,threading,http.client,json
s=c.ThreadingHTTPServer(('127.0.0.1',0),c.Gateway)
threading.Thread(target=s.serve_forever,daemon=True).start()
def send(method='POST',path='/rank',key=c.token,origin=c.origin,items=['Cold brew','Iced latte']):
 conn=http.client.HTTPConnection(*s.server_address,timeout=55)
 conn.request(method,path,json.dumps(dict(q='Iced latte',items=items)),{'Origin':origin,'X-Class':key,'Content-Type':'application/json'})
 r=conn.getresponse();print(r.status,r.read()[:100]);return r.status
assert send('OPTIONS')==204 and send(key='bad')==403 and send(origin='https://other.example')==403 and send(path='/api/chat')==403 and send(items=[])==400 and send()==200
s.shutdown()
