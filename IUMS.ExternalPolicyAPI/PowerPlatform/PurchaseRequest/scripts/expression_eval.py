"""Small offline evaluator for the generated routing and validation expressions.
It does not call connectors or impersonate an Approvals response.
"""
import re,datetime
class Evaluator:
 def __init__(self,text,outputs=None,variables=None):self.s=text.lstrip('@');self.i=0;self.outputs=outputs or {};self.variables=variables or {}
 def ws(self):
  while self.i<len(self.s) and self.s[self.i].isspace():self.i+=1
 def take(self,t):
  self.ws()
  if not self.s.startswith(t,self.i):raise ValueError('Expected '+t+' at '+str(self.i))
  self.i+=len(t)
 def parse(self):
  v=self.value();self.ws()
  if self.i!=len(self.s):raise ValueError('Trailing expression input')
  return v
 def value(self):
  self.ws()
  if self.s[self.i]=="'":
   self.i+=1;v=''
   while True:
    ch=self.s[self.i];self.i+=1
    if ch=="'":
     if self.i<len(self.s) and self.s[self.i]=="'":v+="'";self.i+=1;continue
     break
    v+=ch
  else:
   m=re.match(r'-?\d+(?:\.\d+)?|[A-Za-z_$][\w$]*',self.s[self.i:]);token=m.group();self.i+=len(token);self.ws()
   if self.i<len(self.s) and self.s[self.i]=='(':
    self.i+=1;args=[];self.ws()
    if self.s[self.i]!=')':
     args.append(self.value());self.ws()
     while self.s[self.i]==',':self.i+=1;args.append(self.value());self.ws()
    self.take(')');v=self.call(token,args)
   else:v={'true':True,'false':False,'null':None}.get(token, float(token) if re.fullmatch(r'-?\d+(?:\.\d+)?',token) else token)
  self.ws()
  while self.i<len(self.s) and self.s[self.i] in '?[':
   if self.s[self.i]=='?':self.i+=1
   self.take('[');key=self.value();self.take(']')
   if isinstance(key,(int,float)):
    n=int(key);v=v[n] if isinstance(v,list) and n<len(v) else None
   else:
    for part in key.split('/'):
     v=v.get(part) if isinstance(v,dict) else None
   self.ws()
  return v
 def call(self,n,a):
  if n=='outputs':return self.outputs.get(a[0])
  if n=='variables':return self.variables.get(a[0])
  if n=='if':return a[1] if a[0] else a[2]
  if n=='coalesce':return next((x for x in a if x is not None),None)
  if n=='first':return a[0][0] if a[0] else None
  if n=='length':return len(a[0])
  if n=='equals':return a[0]==a[1]
  if n=='not':return not a[0]
  if n=='and':return all(a)
  if n=='or':return any(a)
  if n=='lessOrEquals':return a[0]<=a[1]
  if n=='less':return a[0]<a[1]
  if n=='greaterOrEquals':return a[0]>=a[1]
  if n=='greater':return a[0]>a[1]
  if n=='empty':return a[0] in (None,'',[],{})
  if n=='toLower':return a[0].lower()
  if n=='trim':return a[0].strip()
  if n=='string':return '' if a[0] is None else str(a[0])
  if n=='int':return int(a[0])
  if n=='json':
   import json
   return json.loads(a[0])
  if n=='utcNow':return datetime.datetime.now(datetime.timezone.utc).isoformat()
  if n=='formatDateTime':return datetime.datetime.fromisoformat(a[0].replace('Z','+00:00')).strftime({'yyyy-MM-dd':'%Y-%m-%d'}[a[1]])
  if n=='ticks':
   d=datetime.datetime.fromisoformat(a[0].replace('Z','+00:00')).replace(tzinfo=None);return (d-datetime.datetime(1,1,1)).total_seconds()*10000000
  raise ValueError('Unsupported offline test function: '+n)
