"""Submit/read one labelled real three-level approval test; never answer approvals."""
import datetime
import json
import sys
import uuid
from platform_api import Platform, ROOT, ENV

p = Platform()
artifact = ROOT / 'artifacts/tests/live-approval-uat.results.json'
if artifact.exists():
    result = json.loads(artifact.read_text())
else:
    assert '--submit' in sys.argv, 'Pass --submit to create the first real approval UAT request'
    assert p.get('/workflows(3286a27a-1b6f-5698-8edf-851e787bae3b)?$select=statecode')['statecode'] == 1
    result = {'requestId': str(uuid.uuid4()), 'amount': 150000,
              'scope': 'Real sequential approval UAT; designated people must respond. No purchase order is placed.',
              'createdAt': datetime.datetime.now(datetime.timezone.utc).isoformat(),
              'humanResponses': 'Not yet verified'}
    p.save('tests/live-approval-uat.results.json', result)
rid = result['requestId']
rows = p.get('/new_purchaserequestses?$select=new_purchaserequestsid&$filter=new_purchaserequestsid%20eq%20' + rid)['value']
if not rows:
    assert '--submit' in sys.argv, 'No row exists; --submit required'
    required = (datetime.date.today() + datetime.timedelta(days=45)).isoformat()
    p.post('/new_purchaserequestses', {
        'new_purchaserequestsid': rid,
        'new_requesttitle': 'AUTOTEST — three-level approval UAT — INR 150000',
        'new_RequestedBy@odata.bind': '/new_employeeonboardinggs(4c81a51a-afe1-f111-84ea-0022480ba974)',
        'new_purchasecategory': 100000000,
        'new_description': 'TEST ONLY: verify Manager, Finance and Director sequential approvals. No real procurement or order.',
        'new_vendorname': 'TEST VENDOR — DO NOT ORDER',
        'new_requestedamount': 150000,
        'transactioncurrencyid@odata.bind': '/transactioncurrencies(eb7f1984-83d4-f111-a05c-0022480ba974)',
        'new_requireddate': required + 'T00:00:00Z',
        'new_businessjustification': 'User-authorized end-to-end UAT with configured real approvers; verify history, emails and final outcome.',
        'new_priority': 100000001, 'new_submissionstate': 100000001})
    print('Submitted one labelled test request:', rid, flush=True)
result['request'] = p.get('/new_purchaserequestses(' + rid + ')?$select=new_requestnumber,new_submissionstate,new_requiredlevels,new_approvalstatus,new_rejectionreason,new_currentlevel')
result['history'] = p.get('/new_prapprovalhistories?$filter=_new_purchaserequest_value%20eq%20' + rid)['value']
result['logs'] = p.get('/new_prworkflowexecutionlogs?$filter=_new_purchaserequest_value%20eq%20' + rid)['value']
result['checkedAt'] = datetime.datetime.now(datetime.timezone.utc).isoformat()
flows = p.get('/providers/Microsoft.ProcessSimple/environments/' + ENV + '/flows?api-version=2016-11-01', flow=True)['value']
result['runs'] = []
for phase, name in [('Intake', 'WF_Purchase_Request_Approval'), ('Approvals', 'WF_Purchase_Request_Sequential_Approvals')]:
    flow = next(f for f in flows if f['properties']['displayName'] == name)
    for log in result['logs']:
        if log.get('new_phase') != phase or not log.get('new_runid'):
            continue
        run_id = log['new_runid']
        base = '/providers/Microsoft.ProcessSimple/environments/' + ENV + '/flows/' + flow['name'] + '/runs/' + run_id
        run = p.get(base + '?api-version=2016-11-01', flow=True)
        actions = p.get(base + '/actions?api-version=2016-11-01', flow=True).get('value', [])
        result['runs'].append({'phase': phase, 'runId': run_id,
            'url': 'https://make.powerautomate.com/environments/' + ENV + '/flows/' + flow['name'] + '/runs/' + run_id,
            'status': run['properties']['status'],
            'actions': [{'name': a['name'], 'status': a['properties'].get('status'), 'error': a['properties'].get('error')} for a in actions]})
p.save('tests/live-approval-uat.results.json', result)
print(json.dumps({'request': result['request'], 'history': [
    {k: h.get(k) for k in ['new_approvallevel', 'new_decision', 'new_approveremail', 'new_comments']} for h in result['history']],
    'logs': [{k: l.get(k) for k in ['new_phase', 'new_executionstatus', 'new_errordetails']} for l in result['logs']],
    'runs': [{**{k: run[k] for k in ['phase','runId','url','status']},
              'relevantActions': [a for a in run['actions'] if a['status'] in ['Waiting','Failed','TimedOut'] or a['name'] in ['Email_Submitted','Manager_Notify_Pending','Finance_Notify_Pending','Director_Notify_Pending']]}
             for run in result['runs']]}, indent=2))
