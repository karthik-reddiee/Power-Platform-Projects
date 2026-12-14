"""Create purchase-scoped least-privilege roles and a read-only field security profile.
No person is assigned a role or granted directory access by this deployment.
"""
import json
from platform_api import Platform,ROOT,SOLUTION
p=Platform();h={'MSCRM.SolutionUniqueName':SOLUTION,'Prefer':'return=representation'}
me=p.get('/WhoAmI');u=p.get('/systemusers('+me['UserId']+')?$select=_businessunitid_value');bu=u['_businessunitid_value']
entities=['new_purchaserequests','new_prapproverconfiguration','new_prapprovalpolicy','new_prapprovalhistory','new_prworkflowexecutionlog','new_employeeonboardingg','transactioncurrency','systemuser','environmentvariabledefinition','environmentvariablevalue']
filter=' or '.join("contains(name,'"+e+"')" for e in entities)+" or name eq 'prvReadUser'"
from urllib.parse import quote
privs=p.get('/privileges?$select=privilegeid,name&$filter='+quote(filter,safe="(),'"))['value']
index={x['name'].lower():x['privilegeid'] for x in privs}
def privilege(op,entity,depth):
 name=('prv'+op+('User' if entity=='systemuser' else entity)).lower()
 if name not in index:raise RuntimeError('Privilege missing: '+name)
 return {'PrivilegeId':index[name],'Depth':depth}
def role(title,permissions):
 found=p.get("/roles?$select=roleid,name&$filter=name%20eq%20'"+quote(title,safe='')+"'%20and%20_businessunitid_value%20eq%20"+bu)['value']
 r=found[0] if found else p.post('/roles',{'name':title,'businessunitid@odata.bind':'/businessunits('+bu+')'},headers=h)
 p.post('/roles('+r['roleid']+')/Microsoft.Dynamics.CRM.AddPrivilegesRole',{'Privileges':permissions})
 p.post('/AddSolutionComponent',{'ComponentId':r['roleid'],'ComponentType':20,'SolutionUniqueName':SOLUTION,'AddRequiredComponents':False})
 return r
requester=[privilege(op,'new_purchaserequests','Basic') for op in ['Create','Read','Append']]+[privilege(op,'new_employeeonboardingg','Basic') for op in ['Read','AppendTo']]+[privilege('Read','transactioncurrency','Global'),privilege('Read','new_prapprovalhistory','Basic')]
approver=[privilege('Read','new_purchaserequests','Basic'),privilege('Read','transactioncurrency','Global')]
operator=[]
for e in entities[:5]:
 for op in ['Create','Read','Write','Append','AppendTo','Assign','Share']:
  if ('prv'+op+e).lower() in index:operator.append(privilege(op,e,'Global'))
for e in entities[5:]:
 key=('prvRead'+('User' if e=='systemuser' else e)).lower()
 if key in index:operator.append(privilege('Read',e,'Global'))
results={'requesterRole':role('PR Requester — Own Requests (Create Only)',requester),'approverRole':role('PR Approver — Assigned Requests (Read Only)',approver),'operatorRole':role('PR Automation Operator',operator)}
profiles=p.get("/fieldsecurityprofiles?$filter=name%20eq%20'PR%20Request%20Status%20Read%20Only'")['value']
f=profiles[0] if profiles else p.post('/fieldsecurityprofiles',{'name':'PR Request Status Read Only','description':'Read business approval results on accessible requests; cannot set or overwrite workflow-controlled columns.'},headers=h)
fid=f['fieldsecurityprofileid']
meta=json.loads((ROOT/'artifacts/schema.deployment.json').read_text())['tables']['new_purchaserequests']
existing=p.get('/fieldpermissions?$filter=_fieldsecurityprofileid_value%20eq%20'+fid)['value'];existing={x['attributelogicalname']:x for x in existing if x['entityname']=='new_purchaserequests'}
readable={'new_approvalstatus','new_submissiondate','new_finalapprovaldate','new_rejectionreason','new_managerapprovalstatus','new_financeapprovalstatus','new_directorapprovalstatus','new_managercomments','new_financecomments','new_directorcomments','new_requiredlevels','new_currentlevel','new_approvaldeadline'}
for a in meta['Attributes']:
 if not a.get('IsSecured'):continue
 name=a['LogicalName'];data={'entityname':'new_purchaserequests','attributelogicalname':name,'cancreate':0,'canread':4 if name in readable else 0,'canupdate':0}
 if name in existing:continue
 p.post('/fieldpermissions',{**data,'fieldsecurityprofileid@odata.bind':'/fieldsecurityprofiles('+fid+')'})
p.post('/AddSolutionComponent',{'ComponentId':fid,'ComponentType':70,'SolutionUniqueName':SOLUTION,'AddRequiredComponents':False})
results['readOnlyProfile']=f;results['assignedToUsers']=False
p.save('security.deployment.json',results)
print('Created purchase-scoped requester, approver, operator roles and a read-only status profile. No user assignments made.')
# A production service account needs a separate full-control profile for protected workflow fields.
profiles=p.get("/fieldsecurityprofiles?$filter=name%20eq%20'PR%20Automation%20Workflow%20Control'")['value']
auto=profiles[0] if profiles else p.post('/fieldsecurityprofiles',{'name':'PR Automation Workflow Control','description':'Assign only to the dedicated purchase-automation service account; permits writing protected workflow fields.'},headers=h)
aid=auto['fieldsecurityprofileid'];permissions=p.get('/fieldpermissions?$filter=_fieldsecurityprofileid_value%20eq%20'+aid)['value'];names={x['attributelogicalname'] for x in permissions if x['entityname']=='new_purchaserequests'}
for a in meta['Attributes']:
 if a.get('IsSecured') and a['LogicalName'] not in names:p.post('/fieldpermissions',{'entityname':'new_purchaserequests','attributelogicalname':a['LogicalName'],'cancreate':4,'canread':4,'canupdate':4,'fieldsecurityprofileid@odata.bind':'/fieldsecurityprofiles('+aid+')'})
p.post('/AddSolutionComponent',{'ComponentId':aid,'ComponentType':70,'SolutionUniqueName':SOLUTION,'AddRequiredComponents':False})
results['automationControlProfile']=auto;p.save('security.deployment.json',results)
print('Created automation-control field profile; no user assignments made.')

# Trusted administrators can request a retry without receiving approval-result write access.
profiles=p.get("/fieldsecurityprofiles?$filter=name%20eq%20'PR%20Recovery%20Operator'")['value']
rec=profiles[0] if profiles else p.post('/fieldsecurityprofiles',{'name':'PR Recovery Operator','description':'Update only the secured recovery-request flag; use alongside the read-only status profile and the PR operator role.'},headers=h)
rid=rec['fieldsecurityprofileid'];perms=p.get('/fieldpermissions?$filter=_fieldsecurityprofileid_value%20eq%20'+rid)['value']
if not any(v['entityname']=='new_purchaserequests' and v['attributelogicalname']=='new_recoveryrequested' for v in perms):p.post('/fieldpermissions',{'entityname':'new_purchaserequests','attributelogicalname':'new_recoveryrequested','cancreate':0,'canread':4,'canupdate':4,'fieldsecurityprofileid@odata.bind':'/fieldsecurityprofiles('+rid+')'})
p.post('/AddSolutionComponent',{'ComponentId':rid,'ComponentType':70,'SolutionUniqueName':SOLUTION,'AddRequiredComponents':False})
results['recoveryOperatorProfile']=rec;p.save('security.deployment.json',results)
