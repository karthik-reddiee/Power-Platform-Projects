"""Verify actual saved definitions and activation states after slow/ambiguous server responses."""
import json,uuid,hashlib
from platform_api import Platform,ROOT,ENV
p=Platform();manifest={}
for f in sorted((ROOT/'artifacts/flows').glob('*.json')):
 name=f.stem;id=str(uuid.uuid5(uuid.NAMESPACE_URL,'iums/purchase-flow/'+name))
 rows=p.get('/workflows?$select=workflowid,name,statecode,clientdata&$filter=workflowid%20eq%20'+id)['value']
 if not rows:manifest[name]={'workflowId':id,'deployed':False};continue
 row=rows[0];actual=json.loads(row['clientdata']);expected=json.loads(f.read_text());same=actual['properties']['definition']==expected['properties']['definition']
 record={'workflowId':id,'deployed':True,'statecode':row['statecode'],'definitionVerified':same}
 if not same:
  p.save('saved-definitions/'+name+'.json',actual)
  record['note']='Saved definition differs from the final local definition; connection configuration may be needed before updating.'
 manifest[name]=record;print(name,json.dumps(record),flush=True)
p.save('flows.deployment.json',manifest)
