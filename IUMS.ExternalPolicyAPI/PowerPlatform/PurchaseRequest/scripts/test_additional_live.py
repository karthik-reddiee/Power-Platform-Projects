"""Safe fixtures for the live change guard and pre-approval recovery; worker must be OFF."""
import json,uuid,datetime
from platform_api import Platform,ROOT,ENV
p=Platform();m=json.loads((ROOT/'artifacts/schema.deployment.json').read_text())['tables'];rs=m['new_purchaserequests']['EntitySetName'];pk=m['new_purchaserequests']['PrimaryIdAttribute']
wid=str(uuid.uuid5(uuid.NAMESPACE_URL,'iums/purchase-flow/WF_Purchase_Request_Sequential_Approvals'));assert p.get('/workflows('+wid+')?$select=statecode')['statecode']==0
base={'new_RequestedBy@odata.bind':'/new_employeeonboardinggs(4c81a51a-afe1-f111-84ea-0022480ba974)','new_purchasecategory':100000000,'new_description':'Synthetic workflow guard/recovery test. No purchase approval is issued.','new_vendorname':'TEST ONLY','new_requestedamount':15000,'transactioncurrencyid@odata.bind':'/transactioncurrencies(eb7f1984-83d4-f111-a05c-0022480ba974)','new_requireddate':'2026-12-30T00:00:00Z','new_businessjustification':'Validate request integrity and controlled retry without issuing approval requests.','new_priority':100000001}
results={}
for kind in ['change-guard','recovery']:
 id=str(uuid.uuid4());data={**base,pk:id,'new_requesttitle':'AUTOTEST PR '+kind+' '+datetime.datetime.now(datetime.timezone.utc).strftime('%H%M%S'),'new_submissionstate':100000000 if kind=='change-guard' else 100000001}
 if kind=='recovery':data['new_requestedamount']=0
 p.post('/'+rs,data)
 results[kind]={'requestId':id,'status':'Fixture created; not yet verified'}
 if kind=='change-guard':
  row=p.get('/'+rs+'('+id+')');keys=['new_requesttitle','new_requestedamount','new_purchasecategory','new_description','new_vendorname','new_requireddate','new_businessjustification','new_priority','_new_requestedby_value','_transactioncurrencyid_value'];snapshot={k:row.get(k) for k in keys}
  p.patch('/'+rs+'('+id+')',{'new_submissionsnapshot':json.dumps(snapshot,separators=(',',':')),'new_submissionstate':100000004,'new_approvalstatus':100000000,'new_processingtoken':str(uuid.uuid4()),'new_employeeemail':'kusham@wscs.ai','new_requiredlevels':1})
  results[kind]['fixtureNote']='Admin-created processing snapshot with Pending decision solely to exercise the integrity guard. No approval or approved decision was fabricated.'
p.save('tests/additional-live.results.json',results)
print(json.dumps(results,indent=2))
