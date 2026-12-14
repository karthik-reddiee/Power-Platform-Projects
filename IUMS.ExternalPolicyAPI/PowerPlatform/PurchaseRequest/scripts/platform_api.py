"""Local deployment helper; credentials are obtained from the signed-in Azure CLI."""
import json, subprocess, urllib.request, urllib.error, time
from pathlib import Path
ORG='https://org3da143fd.crm.dynamics.com'
ENV='c3a11860-6317-e2da-89c6-a35845dfcb0d'
SOLUTION='InsuranceUnderwritingManagement'
ROOT=Path(__file__).resolve().parents[1]
class Platform:
 def __init__(self): self.tokens={}
 def token(self,resource):
  if resource not in self.tokens:
   result=subprocess.run(['az','account','get-access-token','--resource',resource,'--output','json'],capture_output=True,text=True)
   if result.returncode: raise RuntimeError(result.stderr)
   self.tokens[resource]=json.loads(result.stdout)['accessToken']
  return self.tokens[resource]
 def request(self,method,path,data=None,flow=False,headers=None,retry=False):
  resource='https://service.flow.microsoft.com/' if flow else ORG+'/'
  base='https://api.flow.microsoft.com' if flow else ORG+'/api/data/v9.2'
  h={'Authorization':'Bearer '+self.token(resource),'Accept':'application/json','OData-MaxVersion':'4.0','OData-Version':'4.0'}
  if data is not None: h['Content-Type']='application/json; charset=utf-8'
  if headers:h.update(headers)
  req=urllib.request.Request(base+path,data=None if data is None else json.dumps(data).encode(),headers=h,method=method)
  for attempt in range(4):
   try:
    with urllib.request.urlopen(req,timeout=180) as r:
     raw=r.read(); return json.loads(raw) if raw else {'status':r.status,'entityId':r.headers.get('OData-EntityId')}
   except urllib.error.HTTPError as e:
    message=e.read().decode()
    if retry and e.code in (429,502,503,504) and attempt<3:
     time.sleep(min(int(e.headers.get('Retry-After','2')),10));continue
    raise RuntimeError(f'{method} {path}: HTTP {e.code}: {message}') from None
 def get(self,path,**kw):return self.request('GET',path,retry=True,**kw)
 def post(self,path,data,**kw):return self.request('POST',path,data,**kw)
 def patch(self,path,data,**kw):return self.request('PATCH',path,data,**kw)
 def save(self,name,data):
  dest=ROOT/'artifacts'/name;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(json.dumps(data,indent=2)+'\n');return data
