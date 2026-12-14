"""Idempotent, additive Purchase Request schema deployment into the existing solution."""
import json,uuid,shutil
from pathlib import Path
from platform_api import Platform,ROOT,SOLUTION
P=Platform();H={'MSCRM.SolutionUniqueName':SOLUTION}
def label(s):return {'LocalizedLabels':[{'Label':s,'LanguageCode':1033}]}
def column(schema,title,kind='String',**kw):
 d={'@odata.type':'Microsoft.Dynamics.CRM.'+kind+'AttributeMetadata','SchemaName':schema,'DisplayName':label(title),'RequiredLevel':{'Value':'None'},**kw}
 if kind=='String':d.setdefault('MaxLength',500);d.setdefault('FormatName',{'Value':'Text'})
 if kind=='Memo':d.setdefault('MaxLength',50000)
 if kind=='Integer':d.setdefault('MinValue',0);d.setdefault('MaxValue',2147483647);d.setdefault('Format','None')
 if kind=='Decimal':d.setdefault('MinValue',0);d.setdefault('MaxValue',100000000000);d.setdefault('Precision',2)
 if kind=='DateTime':d.setdefault('Format','DateAndTime');d.setdefault('DateTimeBehavior',{'Value':'UserLocal'})
 if kind=='Boolean':d.setdefault('DefaultValue',False);d.setdefault('OptionSet',{'TrueOption':{'Value':1,'Label':label('Yes')},'FalseOption':{'Value':0,'Label':label('No')}})
 return d
def choice(schema,title,options,default=None,secure=False):
 return column(schema,title,'Picklist',OptionSet={'OptionSetType':'Picklist','IsGlobal':False,'Options':[{'Value':v,'Label':label(t)} for v,t in options]},**({'DefaultFormValue':default} if default is not None else {}),IsSecured=secure)
DECISIONS=[(100000000,'Pending'),(100000001,'Approved'),(100000002,'Rejected'),(100000003,'Not Required'),(100000004,'Invalidated'),(100000005,'Expired'),(100000006,'Validation Failed'),(100000007,'Configuration Error'),(100000008,'Execution Error')]
STATES=[(100000000,'Draft'),(100000001,'Submitted'),(100000002,'Validating'),(100000003,'Ready for Approval'),(100000004,'In Approval'),(100000005,'Completed'),(100000006,'Validation Failed'),(100000007,'Configuration Error'),(100000008,'Execution Failed'),(100000009,'Invalidated')]
ROLES=[(100000000,'System'),(100000001,'Manager'),(100000002,'Finance'),(100000003,'Director'),(100000004,'Final')]
request=[column('new_Department','Department'),choice('new_SubmissionState','Submission State',STATES,100000001),column('new_SubmissionDate','Submission Date','DateTime',IsSecured=True),column('new_FinalApprovalDate','Final Approval Date','DateTime',IsSecured=True),column('new_RejectionReason','Rejection / Validation Reason','Memo',IsSecured=True),column('new_SubmissionSnapshot','Submission Snapshot','Memo',IsSecured=True),column('new_ApprovalDetails','Approval Details','Memo',IsSecured=True),column('new_EmployeeEmail','Employee Email',IsSecured=True),column('new_ManagerEmail','Manager Approver Email',IsSecured=True),column('new_FinanceEmail','Finance Approver Email',IsSecured=True),column('new_DirectorEmail','Director Approver Email',IsSecured=True),column('new_RequiredLevels','Required Approval Levels','Integer',IsSecured=True),column('new_CurrentLevel','Current Approval Level','Integer',IsSecured=True),column('new_CurrentApprovalId','Current Approval ID',IsSecured=True),column('new_ApprovalDeadline','Approval Deadline','DateTime',IsSecured=True),column('new_ProcessingToken','Processing Token',IsSecured=True,MaxLength=100),column('new_WorkerClaimId','Worker Claim ID',IsSecured=True,MaxLength=100),column('new_RunId','Processing Run ID',IsSecured=True),column('new_Invalidated','Invalidated','Boolean',IsSecured=True),column('new_RecoveryRequested','Recovery Requested','Boolean',IsSecured=True),column('new_PolicyKey','Applied Policy Key',IsSecured=True)]
for role in ['Manager','Finance','Director']:
 request += [choice('new_'+role+'ApprovalStatus',role+' Approval Status',DECISIONS,100000003,True),column('new_'+role+'Comments',role+' Comments','Memo',IsSecured=True)]
config=[column('new_Name','Configuration Name',IsPrimaryName=True,MaxLength=200),column('new_ConfigurationKey','Configuration Key',MaxLength=150),choice('new_Role','Role',ROLES),column('new_Email','Email',FormatName={'Value':'Email'}),column('new_Active','Active Status','Boolean'),column('new_ApprovalLevel','Approval Level','Integer')]
policy=[column('new_Name','Policy Name',IsPrimaryName=True,MaxLength=200),column('new_PolicyKey','Policy Key',MaxLength=100),column('new_ManagerLimit','Manager Only Limit (INR)','Decimal'),column('new_FinanceLimit','Finance Limit (INR)','Decimal'),column('new_CurrencyCode','Currency Code',MaxLength=3),column('new_ApprovalTimeoutHours','Approval Deadline Hours','Integer'),column('new_ReminderHours','Reminder Interval Hours','Integer'),column('new_Active','Active','Boolean')]
history=[column('new_Name','History Entry',IsPrimaryName=True,MaxLength=200),column('new_ApproverEmail','Approver Email',FormatName={'Value':'Email'}),choice('new_ApprovalLevel','Approval Level',ROLES),choice('new_Decision','Approval Decision',DECISIONS),column('new_Comments','Comments','Memo'),column('new_ApprovalDate','Approval Date','DateTime'),column('new_ApprovalSequence','Approval Sequence','Integer'),column('new_ApprovalId','Power Automate Approval ID'),column('new_DueDate','Approval Due Date','DateTime'),column('new_LastReminder','Last Reminder','DateTime'),column('new_RunId','Flow Run ID'),column('new_ProcessingToken','Processing Token')]
logs=[column('new_Name','Execution Name',IsPrimaryName=True,MaxLength=200),column('new_Phase','Workflow Phase'),choice('new_ExecutionStatus','Execution Status',[(100000000,'Claimed'),(100000001,'Validated'),(100000002,'Running'),(100000003,'Succeeded'),(100000004,'Failed'),(100000005,'Duplicate Skipped'),(100000006,'Recovered')]),column('new_RunId','Flow Run ID'),column('new_StartedOn','Started On','DateTime'),column('new_CompletedOn','Completed On','DateTime'),column('new_ErrorDetails','Error Details','Memo'),column('new_ProcessingToken','Processing Token'),column('new_CorrelationId','Correlation ID')]
manifest={'existingTable':'new_purchaserequests','tables':{},'changes':[]}
def entity(logical,schema,single,plural,attrs,ownership):
 existing=P.get("/EntityDefinitions?$select=LogicalName,MetadataId&$filter=LogicalName%20eq%20'"+logical+"'")['value']
 if not existing:
  data={'@odata.type':'Microsoft.Dynamics.CRM.EntityMetadata','SchemaName':schema,'DisplayName':label(single),'DisplayCollectionName':label(plural),'Description':label('Purchase request automation: '+single),'OwnershipType':ownership,'IsActivity':False,'HasActivities':False,'HasNotes':False,'IsAuditEnabled':{'Value':True},'Attributes':attrs}
  print('Creating table',logical,flush=True);P.post('/EntityDefinitions',data,headers=H);manifest['changes'].append({'createdTable':logical})
 meta=P.get("/EntityDefinitions(LogicalName='"+logical+"')?$select=LogicalName,MetadataId,EntitySetName,PrimaryIdAttribute,PrimaryNameAttribute&$expand=Attributes($select=LogicalName,MetadataId,AttributeType)")
 manifest['tables'][logical]={k:meta[k] for k in ['LogicalName','MetadataId','EntitySetName','PrimaryIdAttribute','PrimaryNameAttribute']}
 names={x['LogicalName'] for x in meta['Attributes']}
 for a in attrs:
  n=a['SchemaName'].lower()
  if n in names:continue
  print('Adding column',logical,n,flush=True);P.post("/EntityDefinitions(LogicalName='"+logical+"')/Attributes",a,headers=H);manifest['changes'].append({'table':logical,'createdColumn':n})
 return meta
entity('new_purchaserequests','new_PurchaseRequests','Purchase Request','Purchase Requests',request,'UserOwned')
entity('new_prapproverconfiguration','new_PRApproverConfiguration','PR Approver Configuration','PR Approver Configurations',config,'OrganizationOwned')
entity('new_prapprovalpolicy','new_PRApprovalPolicy','PR Approval Policy','PR Approval Policies',policy,'OrganizationOwned')
entity('new_prapprovalhistory','new_PRApprovalHistory','PR Approval History','PR Approval Histories',history,'UserOwned')
entity('new_prworkflowexecutionlog','new_PRWorkflowExecutionLog','PR Workflow Execution Log','PR Workflow Execution Logs',logs,'UserOwned')
def lookup(child,schema,title,parent,relation):
 rels=P.get("/EntityDefinitions(LogicalName='"+child+"')/ManyToOneRelationships?$select=SchemaName,ReferencingAttribute,ReferencingEntityNavigationPropertyName,ReferencedEntity,ReferencedAttribute")['value']
 for r in rels:
  if r['ReferencingAttribute']==schema.lower():
   assert r['ReferencedEntity']==parent,'Existing lookup target mismatch';return r
 data={'@odata.type':'Microsoft.Dynamics.CRM.OneToManyRelationshipMetadata','SchemaName':relation,'ReferencedEntity':parent,'ReferencingEntity':child,'CascadeConfiguration':{'Assign':'NoCascade','Delete':'Restrict','Merge':'NoCascade','Reparent':'NoCascade','Share':'NoCascade','Unshare':'NoCascade'},'Lookup':column(schema,title,'Lookup')}
 print('Creating relationship',relation,flush=True);P.post('/RelationshipDefinitions',data,headers=H);manifest['changes'].append({'createdRelationship':relation})
lookup('new_prapproverconfiguration','new_Employee','Employee Override','new_employeeonboardingg','new_PRApproverConfiguration_Employee')
lookup('new_prapproverconfiguration','new_User','Approver User','systemuser','new_PRApproverConfiguration_User')
lookup('new_prapprovalhistory','new_PurchaseRequest','Purchase Request','new_purchaserequests','new_PRApprovalHistory_PurchaseRequest')
lookup('new_prapprovalhistory','new_Approver','Approver','systemuser','new_PRApprovalHistory_Approver')
lookup('new_prworkflowexecutionlog','new_PurchaseRequest','Purchase Request','new_purchaserequests','new_PRWorkflowExecutionLog_PurchaseRequest')
# Publish only the tables changed by this deployment.
P.post('/PublishXml',{'ParameterXml':'<importexportxml><entities>'+''.join('<entity>'+n+'</entity>' for n in manifest['tables'])+'</entities></importexportxml>'})
for n in manifest['tables']:
 manifest['tables'][n]=P.get("/EntityDefinitions(LogicalName='"+n+"')?$select=LogicalName,MetadataId,EntitySetName,PrimaryIdAttribute,PrimaryNameAttribute&$expand=Attributes,ManyToOneRelationships")
P.save('schema.deployment.json',manifest)
print('Schema deployed and published. Changes:',len(manifest['changes']),flush=True)
