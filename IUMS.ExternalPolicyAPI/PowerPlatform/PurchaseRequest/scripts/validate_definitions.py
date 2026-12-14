"""Structural and expression-syntax checks for generated Power Automate definitions."""
import json,re
from pathlib import Path
from platform_api import ROOT
class Expr:
 def __init__(self,s):self.s=s;self.i=0
 def ws(self):
  while self.i<len(self.s) and self.s[self.i].isspace():self.i+=1
 def expect(self,ch):
  self.ws()
  if not self.s.startswith(ch,self.i):raise ValueError(f'Expected {ch!r} at {self.i}: {self.s}')
  self.i+=len(ch)
 def value(self):
  self.ws()
  if self.i>=len(self.s):raise ValueError('Unexpected end: '+self.s)
  if self.s[self.i]=="'":
   self.i+=1
   while True:
    if self.i>=len(self.s):raise ValueError('Unclosed string: '+self.s)
    if self.s[self.i]=="'":
     self.i+=1
     if self.i<len(self.s) and self.s[self.i]=="'":self.i+=1;continue
     break
    self.i+=1
  else:
   m=re.match(r'-?\d+(?:\.\d+)?|[A-Za-z_$][\w$]*',self.s[self.i:])
   if not m:raise ValueError(f'Expected value at {self.i}: {self.s}')
   token=m.group();self.i+=len(token);self.ws()
   if self.i<len(self.s) and self.s[self.i]=='(':
    self.i+=1;self.ws()
    if self.i<len(self.s) and self.s[self.i]!=')':
     self.value();self.ws()
     while self.i<len(self.s) and self.s[self.i]==',':self.i+=1;self.value();self.ws()
    self.expect(')')
   elif token not in ['true','false','null'] and not re.fullmatch(r'-?\d+(?:\.\d+)?',token):raise ValueError('Unexpected identifier: '+token)
  self.ws()
  while self.i<len(self.s) and self.s[self.i] in '?[':
   if self.s[self.i]=='?':self.i+=1
   self.expect('[');self.value();self.expect(']');self.ws()
 def parse(self):
  self.value();self.ws()
  if self.i!=len(self.s):raise ValueError(f'Unexpected trailing input at {self.i}: {self.s}')
def expressions(s):
 if s.startswith('@') and not s.startswith('@{'):
  yield s[1:];return
 # Interpolation expressions do not contain unquoted braces in this project.
 for m in re.finditer(r'@\{([^{}]*)\}',s):yield m.group(1)
def walk(v,path=''):
 if isinstance(v,dict):
  for k,x in v.items():yield from walk(x,path+'/'+k)
 elif isinstance(v,list):
  for i,x in enumerate(v):yield from walk(x,path+'/'+str(i))
 elif isinstance(v,str):
  for x in expressions(v):yield path,x
def action_names(actions):
 names=[]
 for n,a in actions.items():
  names.append(n)
  for nested in [a.get('actions',{}),a.get('else',{}).get('actions',{})]:names+=action_names(nested)
 return names
if __name__=='__main__':
 count=0;errors=[]
 for f in sorted((ROOT/'artifacts/flows').glob('*.json')):
  d=json.loads(f.read_text());names=action_names(d['properties']['definition']['actions'])
  if len(names)!=len(set(names)):errors.append((f.name,'Duplicate action names'))
  for path,e in walk(d):
   try:Expr(e).parse();count+=1
   except ValueError as exc:errors.append((f.name,path,str(exc)))
  # Every action-level dependency must reference a sibling action, never a nested action.
  def dependencies(aa):
   for n,a in aa.items():
    for dep in a.get('runAfter',{}):
     if dep not in aa:errors.append((f.name,n,'Invalid sibling dependency '+dep))
    for child in [a.get('actions',{}),a.get('else',{}).get('actions',{})]:dependencies(child)
  dependencies(d['properties']['definition']['actions'])
  print(f.name,len(names),'actions')
 print('Expression syntax checked:',count)
 for e in errors:print('ERROR',e)
 if errors:raise SystemExit(1)
 print('PASS: unique names, sibling dependencies and generated expression syntax.')
