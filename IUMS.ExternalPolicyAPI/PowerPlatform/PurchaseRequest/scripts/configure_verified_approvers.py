"""Apply the explicitly supplied approvers; validate identities before activation.

Does not submit requests, replay failures, or simulate human approval decisions.
"""
import json
from urllib.parse import quote
from platform_api import Platform, ROOT, ORG

p = Platform()
specs = [
    ('Manager', 'vduddukuri@wscs.ai', 'Manager:4c81a51a-afe1-f111-84ea-0022480ba974'),
    ('Finance', 'vgundaboina@wscs.ai', 'Finance:Default'),
    ('Director', 'snunugonda@wscs.ai', 'Director:Default'),
]
security = json.loads((ROOT / 'artifacts/security.deployment.json').read_text())
role_id = security['approverRole']['roleid']
profile_id = security['readOnlyProfile']['fieldsecurityprofileid']
role = p.get(f'/roles({role_id})?$select=_businessunitid_value')
employee = p.get('/new_employeeonboardinggs(4c81a51a-afe1-f111-84ea-0022480ba974)?$select=new_email')
verified = []
for level, (name, email, key) in enumerate(specs, 1):
    query = quote(f"internalemailaddress eq '{email}' and isdisabled eq false and applicationid eq null and accessmode eq 0")
    users = p.get('/systemusers?$select=systemuserid,fullname,internalemailaddress,_businessunitid_value&$filter=' + query)['value']
    assert len(users) == 1, f'{name}: exactly one eligible user required'
    user = users[0]
    assert email.casefold() != employee['new_email'].casefold(), 'Self approval forbidden'
    assert user['_businessunitid_value'] == role['_businessunitid_value'], 'Map a business-unit-compatible role first'
    configs = p.get('/new_prapproverconfigurations?$select=new_prapproverconfigurationid&$filter=' + quote(f"new_configurationkey eq '{key}'"))['value']
    assert len(configs) == 1, 'Existing configuration must be unique'
    verified.append((name, email, level, user, configs[0]['new_prapproverconfigurationid']))
assert len({v[3]['systemuserid'] for v in verified}) == 3, 'Distinct approvers required'
queued = p.get('/new_purchaserequestses?$select=new_purchaserequestsid&$filter=new_submissionstate%20eq%20100000003')['value']
assert not queued, 'Review queued requests before enabling the worker'
result = {'requester': 'EMP001', 'failureAlertEmail': 'dummiemeh@gmail.com',
          'automationOwner': 'Existing Karthik account retained; no ownership changes',
          'recoveryOperators': 'Existing administrator only',
          'approvalTesting': 'Not run: actual approver responses still required'}
for name, email, level, user, config_id in verified:
    uid = user['systemuserid']
    # Only the purchase-scoped read role/profile; no operator or workflow-write access.
    roles = p.get(f'/systemusers({uid})/systemuserroles_association?$select=roleid')['value']
    if not any(r['roleid'] == role_id for r in roles):
        p.post(f'/systemusers({uid})/systemuserroles_association/$ref', {'@odata.id': ORG + '/api/data/v9.2/roles(' + role_id + ')'})
    profiles = p.get(f'/systemusers({uid})/systemuserprofiles_association?$select=fieldsecurityprofileid')['value']
    if not any(r['fieldsecurityprofileid'] == profile_id for r in profiles):
        p.post(f'/systemusers({uid})/systemuserprofiles_association/$ref', {'@odata.id': ORG + '/api/data/v9.2/fieldsecurityprofiles(' + profile_id + ')'})
    p.patch(f'/new_prapproverconfigurations({config_id})', {
        'new_name': name + ' approver — verified tenant user', 'new_email': email,
        'new_approvallevel': level, 'new_active': True,
        'new_User@odata.bind': '/systemusers(' + uid + ')'})
    actual = p.get(f'/new_prapproverconfigurations({config_id})?$select=new_email,new_active,_new_user_value,new_approvallevel')
    assert actual['new_active'] and actual['_new_user_value'] == uid and actual['new_email'] == email
    assert any(r['roleid'] == role_id for r in p.get(f'/systemusers({uid})/systemuserroles_association?$select=roleid')['value'])
    assert any(r['fieldsecurityprofileid'] == profile_id for r in p.get(f'/systemusers({uid})/systemuserprofiles_association?$select=fieldsecurityprofileid')['value'])
    result[name] = {'email': email, 'active': True, 'eligibleTenantUserFound': True,
                    'userId': uid, 'readback': actual, 'approverRoleVerified': True, 'readOnlyProfileVerified': True}
    print(name, email, 'active; user, scoped read role and profile verified', flush=True)
p.save('configuration.user-supplied-pending.json', result)
p.save('configuration.verified-approvers.json', result)
worker_id = '3286a27a-1b6f-5698-8edf-851e787bae3b'
p.patch('/workflows(' + worker_id + ')', {'statecode': 1})
worker = p.get('/workflows(' + worker_id + ')?$select=workflowid,name,statecode')
assert worker['statecode'] == 1, 'Worker activation not verified'
p.save('approval-worker.activation.json', {'worker': worker, 'queuedRequestsBeforeActivation': 0,
    'approvalRequestsSentByThisScript': 0, 'humanApprovalTesting': 'Not run'})
print('Worker enabled and read back. No requests submitted or replayed.', flush=True)
