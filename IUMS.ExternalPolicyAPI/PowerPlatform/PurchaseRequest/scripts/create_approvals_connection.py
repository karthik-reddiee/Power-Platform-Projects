"""Create the parameterless Standard Approvals connection with the signed-in account.
This does not issue an approval. The approval worker remains Draft.
"""
import json,uuid,urllib.request,urllib.error
from platform_api import Platform,ROOT,ENV
p=Platform();token=p.token('https://service.powerapps.com/');name='shared-approvals-'+uuid.uuid5(uuid.NAMESPACE_URL,'iums/purchase/standard-approvals-connection').hex
url='https://api.powerapps.com/providers/Microsoft.PowerApps/apis/shared_approvals/connections/'+name+'?api-version=2016-11-01'
body={'properties':{'apiId':'/providers/Microsoft.PowerApps/apis/shared_approvals','displayName':'PR Standard Approvals','connectionParameters':{},'environment':{'id':'/providers/Microsoft.PowerApps/environments/'+ENV,'name':ENV}}}
request=urllib.request.Request(url,data=json.dumps(body).encode(),headers={'Authorization':'Bearer '+token,'Content-Type':'application/json','Accept':'application/json'},method='PUT')
try:
 with urllib.request.urlopen(request,timeout=45) as response:d=json.load(response)
 name=d.get('name',name);props=d.get('properties',{})
 p.save('approvals.connection.json',{'name':name,'id':d.get('id'),'statuses':props.get('statuses'),'configured':True})
 print('Approvals connection created:',name,props.get('statuses'))
except urllib.error.HTTPError as e:
 message=e.read().decode();p.save('approvals.connection.blocker.json',{'configured':False,'httpStatus':e.code,'message':message});print('Connection creation blocked:',e.code,message)
