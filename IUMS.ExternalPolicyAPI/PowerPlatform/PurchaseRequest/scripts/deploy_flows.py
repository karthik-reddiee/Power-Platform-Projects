"""Deploy solution-aware flows through the supported Dataverse Workflow API."""
import json,uuid
from platform_api import Platform,ROOT,SOLUTION
p=Platform();h={'MSCRM.SolutionUniqueName':SOLUTION,'Prefer':'return=representation'}
manifest=json.loads((ROOT/'artifacts/flows.deployment.json').read_text()) if (ROOT/'artifacts/flows.deployment.json').exists() else {}
for f in sorted((ROOT/'artifacts/flows').glob('*.json')):
 name=f.stem;id=str(uuid.uuid5(uuid.NAMESPACE_URL,'iums/purchase-flow/'+name));definition=json.loads(f.read_text())
 existing=p.get('/workflows?$select=workflowid,statecode&$filter=workflowid%20eq%20'+id)['value']
 body={'category':5,'name':name,'type':1,'primaryentity':'none','description':'Purchase request automation. See repository PowerPlatform/PurchaseRequest/docs for configuration, security and verified tests.','clientdata':json.dumps(definition,separators=(',',':'))}
 try:
  if existing:p.patch('/workflows('+id+')',{'clientdata':body['clientdata'],'description':body['description']})
  else:p.post('/workflows',{'workflowid':id,**body},headers=h)
  p.post('/AddSolutionComponent',{'ComponentId':id,'ComponentType':29,'SolutionUniqueName':SOLUTION,'AddRequiredComponents':False})
  if name!='WF_Purchase_Request_Sequential_Approvals':
   try:p.patch('/workflows('+id+')',{'statecode':1});activation='Activated'
   except Exception as e:activation='Activation blocked: '+str(e)
  else:activation='Draft: Approvals connection and valid approver accounts required'
  saved=p.get('/workflows('+id+')?$select=workflowid,name,statecode,clientdata')
  assert json.loads(saved['clientdata'])['properties']['definition']==definition['properties']['definition'],'Server definition differs'
  manifest[name]={'workflowId':id,'statecode':saved['statecode'],'activation':activation,'definitionVerified':True}
  print(name,json.dumps(manifest[name]),flush=True)
 except Exception as e:
  manifest[name]={'workflowId':id,'error':str(e)};print(name,'BLOCKED',str(e),flush=True)
 p.save('flows.deployment.json',manifest)
