"""Safe live intake tests. Never exercises actual approval creation or responses.
Requires the approval worker to remain Draft and placeholder approvers inactive.
"""
import json,uuid,datetime,sys,concurrent.futures,time
from platform_api import Platform,ROOT,ENV
p=Platform();manifest=json.loads((ROOT/'artifacts/flows.deployment.json').read_text());schema=json.loads((ROOT/'artifacts/schema.deployment.json').read_text())['tables']
worker={'workflowId':str(uuid.uuid5(uuid.NAMESPACE_URL,'iums/purchase-flow/WF_Purchase_Request_Sequential_Approvals'))}
assert worker.get('workflowId'),'Approval-worker deployment must exist before testing'
w=p.get('/workflows('+worker['workflowId']+')?$select=statecode');assert w['statecode']==0,'Refusing tests while approval worker is enabled'
configs=p.get('/'+schema['new_prapproverconfiguration']['EntitySetName']+'?$select=new_configurationkey,new_active')['value'];assert configs and all(not c['new_active'] for c in configs),'Approver configuration changed; manual review required before tests'
rs=schema['new_purchaserequests']['EntitySetName'];pk=schema['new_purchaserequests']['PrimaryIdAttribute'];tag=datetime.datetime.now(datetime.timezone.utc).strftime('%m%d%H%M%S')
results={'scope':'Live intake/validation only; no approval request or decision is simulated or issued.','workerVerifiedDraft':True,'testRunTag':tag,'cases':[]}
policy=p.get('/'+schema['new_prapprovalpolicy']['EntitySetName']+"?$filter=new_policykey%20eq%20'Default-INR'")['value'];results['livePolicy']=policy
for amount,expected in [(15000,1),(50000,2),(150000,3),(0,None)]:
 id=str(uuid.uuid4());data={pk:id,'new_requesttitle':f'AUTOTEST PR intake INR {amount} [{tag}]','new_RequestedBy@odata.bind':'/new_employeeonboardinggs(4c81a51a-afe1-f111-84ea-0022480ba974)','new_purchasecategory':100000000,'new_description':'Synthetic purchase request for intake verification only. Approval worker is OFF.','new_vendorname':'TEST — no order will be placed','new_requestedamount':amount,'transactioncurrencyid@odata.bind':'/transactioncurrencies(eb7f1984-83d4-f111-a05c-0022480ba974)','new_requireddate':'2026-12-30T00:00:00Z','new_businessjustification':'Verify configured routing and fail-closed behavior with inactive placeholder approvers.','new_priority':100000001,'new_submissionstate':100000001}
 p.post('/'+rs,data,headers={'Prefer':'return=representation'})
 results['cases'].append({'scenario':f'INR {amount} intake','requestId':id,'amount':amount,'expectedLevels':expected,'expectedState':100000007 if amount else 100000006,'status':'Pending trigger delivery'})
 p.save('tests/live-intake.results.json',results);print('Created labeled intake test:',amount,id,flush=True)
print('Tests created. Poll results with verify_live_tests.py.',flush=True)
