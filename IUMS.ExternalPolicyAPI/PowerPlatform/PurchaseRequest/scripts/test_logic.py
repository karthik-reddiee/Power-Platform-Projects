"""Offline contracts executed against expressions extracted from actual generated flow JSON."""
import json
from platform_api import ROOT
from expression_eval import Evaluator
files={f.stem:json.loads(f.read_text())['properties']['definition'] for f in (ROOT/'artifacts/flows').glob('*.json')}
def find(actions,name):
 for n,a in actions.items():
  if n==name:return a
  for child in [a.get('actions',{}),a.get('else',{}).get('actions',{})]:
   found=find(child,name)
   if found:return found
 return None
main=files['WF_Purchase_Request_Approval']['actions'];worker=files['WF_Purchase_Request_Sequential_Approvals']['actions']
policy=json.loads((ROOT/'artifacts/tests/live-intake.results.json').read_text())['livePolicy'][0]
results=[]
def test(name,value,expected):
 assert value==expected,(name,value,expected)
 results.append({'scenario':name,'mode':'Offline evaluation of generated expressions; not an approval test','status':'PASS','actual':value,'expected':expected})
expr=find(main,'Set_Required_Levels')['inputs']['value']
for amount,expected in [(15000,1),(25000,1),(25000.01,2),(50000,2),(100000,2),(100000.01,3),(150000,3)]:
 value=Evaluator(expr,{'Get_Request':{'body':{'new_requestedamount':amount}},'Get_Policy':{'body':{'value':[policy]}}}).parse();test('Amount routing INR '+str(amount),value,expected)
# Validate the actual self-approval expression with a resolved, active but self-appointed manager.
config={'new_email':'requester@example.invalid','new_active':True,'_new_user_value':'requester-guid'}
outputs={'Get_Manager_Config':{'body':{'value':[config]}},'Resolve_Manager_User':{'body':{'value':[{'systemuserid':'requester-guid'}]}},'Manager_Email':'requester@example.invalid'}
expr=find(main,'Manager_Config_Valid')['inputs'];test('Self approval denied',Evaluator(expr,outputs,{'varEmployeeEmail':'requester@example.invalid'}).parse(),False)
outputs['Manager_Email']='manager@example.invalid';outputs['Get_Manager_Config']['body']['value'][0]['new_active']=False
test('Inactive manager configuration denied',Evaluator(expr,outputs,{'varEmployeeEmail':'requester@example.invalid'}).parse(),False)
missing_manager={'Get_Manager_Config':{'body':{'value':[]}},'Resolve_Manager_User':{'body':{'value':[]}},'Manager_Email':''}
test('Missing manager denied',Evaluator(find(main,'Manager_Config_Valid')['inputs'],missing_manager,{'varEmployeeEmail':'requester@example.invalid'}).parse(),False)
for role,levels in [('Finance',2),('Director',3)]:
 o={'Get_'+role+'_Config':{'body':{'value':[]}},'Resolve_'+role+'_User':{'body':{'value':[]}},role+'_Email':'','Manager_Email':'manager@example.invalid','Finance_Email':'finance@example.invalid'}
 expr=find(main,role+'_Config_Valid')['inputs'];test('Missing '+role+' denied when required',Evaluator(expr,o,{'varEmployeeEmail':'requester@example.invalid','varRequiredLevels':levels}).parse(),False)
for role in ['Manager','Finance','Director']:
 expr=find(worker,role+'_Was_Rejected')['expression']
 for decision,expected in [('Reject',True),('Approve',False)]:test(role+' rejection branch '+decision,Evaluator(expr,{role+'_Approval':{'body':{'outcome':decision}}}).parse(),expected)
for role in ['Finance','Director']:
 expr=find(worker,role+'_Stage')['expression'];test('No '+role+' after rejection',Evaluator(expr,{'Get_Request':{'body':{'new_requiredlevels':3}}},{'varStop':True}).parse(),False)
# Ensure the tested guard covers every submitted business field, including lookups.
guard=json.dumps(find(files['WF_Purchase_Request_Change_Guard']['actions'],'Current_Business_Snapshot')['inputs'])
for field in ['new_requestedamount','new_purchasecategory','new_businessjustification','_new_requestedby_value','_transactioncurrencyid_value']:assert field in guard
results.append({'scenario':'Change guard includes amount, category, justification and both lookups','mode':'Static contract','status':'PASS'})
message_metadata=json.loads((ROOT/'artifacts/inspection/trigger-message-options.json').read_text())
modified=next(v['Value'] for v in message_metadata['OptionSet']['Options'] if v['Label']['UserLocalizedLabel']['Label']=='Modified')
for name in ['WF_Purchase_Request_Admin_Recovery','WF_Purchase_Request_Change_Guard']:
 actual=next(iter(files[name]['triggers'].values()))['inputs']['parameters']['subscriptionRequest/message']
 test(name+' uses live-metadata Modified value',actual,modified)
(ROOT/'artifacts/tests/logic.results.json').write_text(json.dumps(results,indent=2)+'\n')
print(len(results),'offline routing/security/rejection/change-guard contracts passed. No approval was issued or responded to.')
