"""Configure solution-owned settings and inactive approver placeholders; never create directory identities."""
import json,uuid
from platform_api import Platform,ROOT,SOLUTION,ORG
p=Platform();h={'MSCRM.SolutionUniqueName':SOLUTION,'Prefer':'return=representation'}
m=json.loads((ROOT/'artifacts/schema.deployment.json').read_text());tables=m['tables']
config=tables['new_prapproverconfiguration'];policy=tables['new_prapprovalpolicy']
results={}
def ensure_row(setname,pk,stablekey,data):
 id=str(uuid.uuid5(uuid.NAMESPACE_URL,'iums/purchase-requests/'+stablekey))
 existing=p.get('/'+setname+'?$filter='+pk+'%20eq%20'+id)['value']
 if not existing:p.post('/'+setname,{pk:id,**data},headers=h)
 return id
results['policyId']=ensure_row(policy['EntitySetName'],policy['PrimaryIdAttribute'],'policy/default-inr',{'new_name':'Default INR Purchase Approval Policy','new_policykey':'Default-INR','new_managerlimit':25000,'new_financelimit':100000,'new_currencycode':'INR','new_approvaltimeouthours':72,'new_reminderhours':24,'new_active':True})
for role,level,email,key in [('Manager',1,'manager.approver@yourdomain.com','Manager:4c81a51a-afe1-f111-84ea-0022480ba974'),('Finance',2,'finance.approver@yourdomain.com','Finance:Default'),('Director',3,'director.approver@yourdomain.com','Director:Default')]:
 data={'new_name':role+' approver — REPLACE PLACEHOLDER','new_configurationkey':key,'new_role':100000000+level,'new_email':email,'new_active':False,'new_approvallevel':level}
 if role=='Manager':data['new_Employee@odata.bind']='/new_employeeonboardinggs(4c81a51a-afe1-f111-84ea-0022480ba974)'
 results[role+'ConfigId']=ensure_row(config['EntitySetName'],config['PrimaryIdAttribute'],'approver/'+key,data)
# Existing Approval Status uses a global choice. Preserve it; technical outcomes use Submission State.
for schema,title,default in [('new_PR_EnvironmentUrl','PR Environment URL',ORG),('new_PR_OperationsEmail','PR Operations Email','kusham@wscs.ai'),('new_PR_TimeZone','PR Business Time Zone','India Standard Time')]:
 defs=p.get("/environmentvariabledefinitions?$filter=schemaname%20eq%20'"+schema+"'")['value']
 if defs: d=defs[0]
 else:d=p.post('/environmentvariabledefinitions',{'schemaname':schema,'displayname':title,'type':100000000,'defaultvalue':default,'description':'Purchase request environment configuration. Change the current value when deploying to another environment.'},headers=h)
 results[schema]=d['environmentvariabledefinitionid']
refs=p.get('/connectionreferences?$select=connectionreferenceid,connectionreferencelogicalname,connectionid,connectorid')['value']
approvals=next((r for r in refs if r['connectionreferencelogicalname']=='new_pr_approvals'),None)
if approvals is None:approvals=p.post('/connectionreferences',{'connectionreferencelogicalname':'new_pr_approvals','connectionreferencedisplayname':'PR — Standard Approvals (connection required)','connectorid':'/providers/Microsoft.PowerApps/apis/shared_approvals'},headers=h)
results['approvalsReference']=approvals
results['connections']={}
for name in ['new_sharedcommondataserviceforapps_51413','new_sharedoffice365_f047f']:
 r=next(r for r in refs if r['connectionreferencelogicalname']==name)
 # Reuse existing references; explicitly retain solution membership.
 results['connections'][name]=r
p.post('/PublishXml',{'ParameterXml':'<importexportxml><entities><entity>new_purchaserequests</entity></entities></importexportxml>'})
p.save('configuration.deployment.json',results)
print(json.dumps({'policyId':results['policyId'],'approvers':'3 inactive placeholders; no directory accounts created','approvalsConnection':'Configured' if approvals.get('connectionid') else 'Not configured','environmentVariables':3,'connectionReferences':'Reused Dataverse and Outlook; created unbound Approvals reference'},indent=2))
