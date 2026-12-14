"""Final readback of safe guard/recovery/duplicate tests; no approvals are created."""
import json,urllib.request
from platform_api import Platform,ROOT,ENV
p=Platform();m=json.loads((ROOT/'artifacts/schema.deployment.json').read_text())['tables'];s=m['new_purchaserequests']['EntitySetName'];h=m['new_prapprovalhistory']['EntitySetName'];l=m['new_prworkflowexecutionlog']['EntitySetName'];r=json.loads((ROOT/'artifacts/tests/additional-live.results.json').read_text())
for key,case in r.items():
 id=case['requestId'];row=p.get('/'+s+'('+id+')?$select=new_submissionstate,new_invalidated,new_recoveryrequested,new_requestedamount,new_processingtoken,new_rejectionreason');history=p.get('/'+h+'?$select=new_approvallevel,new_decision,new_comments&$filter=_new_purchaserequest_value%20eq%20'+id)['value'];logs=p.get('/'+l+'?$select=new_phase,new_executionstatus,new_runid&$filter=_new_purchaserequest_value%20eq%20'+id)['value'];case.update({'row':row,'history':history,'executionLogs':logs})
 if key=='change-guard':case['status']='PASS' if row['new_submissionstate']==100000009 and row['new_invalidated'] else 'FAIL'
 else:case['status']='PASS' if row['new_submissionstate']==100000007 and len([x for x in logs if x['new_phase']=='Intake'])==2 and any(x['new_phase']=='Recovery' and x['new_executionstatus']==100000006 for x in logs) else 'FAIL'
 assert not any(x['new_approvallevel'] in [100000001,100000002,100000003] for x in history),'Unexpected financial-stage history'
 print(key,case['status'],'state',row['new_submissionstate'],'history',len(history),'logs',len(logs))
p.save('tests/additional-live.results.json',r)
# Locate the replayed run by its successful stale-event termination, and verify the trigger's row.
base=json.loads((ROOT/'artifacts/tests/live-intake.results.json').read_text());duplicate=json.loads((ROOT/'artifacts/tests/duplicate.resubmit.json').read_text());flow='/providers/Microsoft.ProcessSimple/environments/'+ENV+'/flows/'+base['intakeFlowResourceId'];runs=p.get(flow+'/runs?api-version=2016-11-01&$top=15',flow=True)['value'];known={x.get('runId') for x in base['cases']};result={'status':'NOT VERIFIED'}
for run in runs:
 if run['name'] in known:continue
 actions=p.get(flow+'/runs/'+run['name']+'/actions?api-version=2016-11-01',flow=True)['value'];byname={x['name']:x['properties'].get('status') for x in actions}
 if byname.get('Ignore_Stale_Event')!='Succeeded':continue
 with urllib.request.urlopen(run['properties']['trigger']['outputsLink']['uri'],timeout=30) as response:body=json.load(response)['body']
 if body.get('new_purchaserequestsid')!=duplicate['requestId']:continue
 emails=[x for x in actions if x['properties'].get('status')=='Succeeded' and x['name'].endswith('_Email')]
 history=p.get('/'+h+'?$select=new_approvallevel&$filter=_new_purchaserequest_value%20eq%20'+duplicate['requestId'])['value'];logs=p.get('/'+l+'?$select=new_phase&$filter=_new_purchaserequest_value%20eq%20'+duplicate['requestId'])['value'];assert not emails and len(history)==1 and len(logs)==1
 result={'status':'PASS','requestId':duplicate['requestId'],'replayedRunId':run['name'],'historyRows':len(history),'executionLogRows':len(logs),'newEmails':0,'note':'Replay exited through Ignore Stale Event; no claim, financial stage or notification repeated.'};break
p.save('tests/duplicate.results.json',result);print('Duplicate replay:',result['status'])
