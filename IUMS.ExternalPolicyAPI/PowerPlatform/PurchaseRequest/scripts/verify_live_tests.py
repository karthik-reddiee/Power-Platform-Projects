"""Read back the safe live tests, including rows, history, execution logs and action statuses."""
import json,concurrent.futures
from platform_api import Platform,ROOT,ENV,ORG
p=Platform();p.token(ORG+'/');p.token('https://service.flow.microsoft.com/')
m=json.loads((ROOT/'artifacts/schema.deployment.json').read_text())['tables'];results=json.loads((ROOT/'artifacts/tests/live-intake.results.json').read_text())
flows=p.get('/providers/Microsoft.ProcessSimple/environments/'+ENV+'/flows?api-version=2016-11-01',flow=True)['value']
f=next(x for x in flows if x['properties']['displayName']=='WF_Purchase_Request_Approval');resource=f['name'];results['intakeFlowResourceId']=resource
rs=m['new_purchaserequests']['EntitySetName'];hs=m['new_prapprovalhistory']['EntitySetName'];ls=m['new_prworkflowexecutionlog']['EntitySetName']
def verify(c):
 id=c['requestId'];r=p.get('/'+rs+'('+id+')?$select=new_requestnumber,new_submissionstate,new_requiredlevels,new_rejectionreason,new_approvalstatus,new_processingtoken')
 history=p.get('/'+hs+'?$select=new_approvallevel,new_decision,new_comments&$filter=_new_purchaserequest_value%20eq%20'+id)['value']
 logs=p.get('/'+ls+'?$select=new_phase,new_runid,new_executionstatus,new_errordetails&$filter=_new_purchaserequest_value%20eq%20'+id)['value']
 c['actualState']=r['new_submissionstate'];c['requestNumber']=r.get('new_requestnumber');c['actualLevels']=r.get('new_requiredlevels');c['reason']=r.get('new_rejectionreason');c['history']=history;c['executionLogs']=logs
 c['approvalStageHistoryCount']=sum(x['new_approvallevel'] in [100000001,100000002,100000003] for x in history)
 c['status']='Pending' if r['new_submissionstate'] in [100000001,100000002] else 'PASS' if (r['new_submissionstate']==c['expectedState'] and (c['expectedLevels'] is None or c['expectedLevels']==r.get('new_requiredlevels')) and c['approvalStageHistoryCount']==0 and len([x for x in logs if x.get('new_phase')=='Intake'])==1) else 'FAIL'
 intake=next((x for x in logs if x.get('new_phase')=='Intake'),None)
 if intake and intake.get('new_runid'):
  c['runId']=intake['new_runid'];c['runUrl']='https://make.powerautomate.com/environments/'+ENV+'/flows/'+resource+'/runs/'+c['runId']
  a=p.get('/providers/Microsoft.ProcessSimple/environments/'+ENV+'/flows/'+resource+'/runs/'+c['runId']+'/actions?api-version=2016-11-01',flow=True)
  c['actions']=[{'name':x['name'],'status':x['properties'].get('status'),'error':x['properties'].get('error')} for x in a.get('value',[])]
 return c
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:results['cases']=list(ex.map(verify,results['cases']))
p.save('tests/live-intake.results.json',results)
for c in results['cases']:print(c['scenario'],c['status'],'state=',c['actualState'],'levels=',c['actualLevels'],'stageApprovals=',c['approvalStageHistoryCount'],'reason=',c['reason'])
