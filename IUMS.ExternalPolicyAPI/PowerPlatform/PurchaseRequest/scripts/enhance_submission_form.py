"""Attach a native model-driven form library and administrator recovery flag."""
import json,uuid,base64,xml.etree.ElementTree as ET
from platform_api import Platform,ROOT,SOLUTION
p=Platform();h={'MSCRM.SolutionUniqueName':SOLUTION,'Prefer':'return=representation'}
app=json.loads((ROOT/'artifacts/app.deployment.json').read_text());fid=app['forms']['new_purchaserequests'];wid=str(uuid.uuid5(uuid.NAMESPACE_URL,'iums/purchase-app/submission-js'));name='new_pr_submission_form.js'
resource={'name':name,'displayname':'PR Request Submission Form','webresourcetype':3,'content':base64.b64encode((ROOT/'app/pr_submission_form.js').read_bytes()).decode()}
found=p.get('/webresourceset?$select=webresourceid&$filter=webresourceid%20eq%20'+wid)['value']
if found:p.patch('/webresourceset('+wid+')',resource)
else:p.post('/webresourceset',{'webresourceid':wid,**resource},headers=h)
p.post('/AddSolutionComponent',{'ComponentId':wid,'ComponentType':61,'SolutionUniqueName':SOLUTION,'AddRequiredComponents':False})
forms=p.get('/systemforms?$select=formxml&$filter=formid%20eq%20'+fid)['value'];form=ET.fromstring(forms[0]['formxml'])
if form.find(".//control[@datafieldname='new_recoveryrequested']") is None:
 rows=form.find('.//section/rows');row=ET.SubElement(rows,'row');cell=ET.SubElement(row,'cell',{'id':'{'+str(uuid.uuid4())+'}','showlabel':'true'});labels=ET.SubElement(cell,'labels');ET.SubElement(labels,'label',{'description':'Request pre-approval recovery (administrators)','languagecode':'1033'});ET.SubElement(cell,'control',{'id':'new_recoveryrequested','datafieldname':'new_recoveryrequested','classid':'{67FAC785-CD58-4f9f-ABB3-4B7DDC6ED5ED}','disabled':'false'})
libraries=form.find('formLibraries')
if libraries is None:libraries=ET.SubElement(form,'formLibraries')
if not any(c.get('name')==name for c in libraries):ET.SubElement(libraries,'Library',{'name':name,'libraryUniqueId':'{'+wid+'}'})
events=form.find('events')
if events is None:events=ET.SubElement(form,'events')
event=next((v for v in events if v.get('name')=='onload'),None)
if event is None:event=ET.SubElement(events,'event',{'name':'onload','application':'false','active':'true'})
handlers=event.find('Handlers')
if handlers is None:handlers=ET.SubElement(event,'Handlers')
if not any(c.get('functionName')=='PR.Submission.onLoad' for c in handlers):ET.SubElement(handlers,'Handler',{'functionName':'PR.Submission.onLoad','libraryName':name,'handlerUniqueId':'{'+str(uuid.uuid5(uuid.NAMESPACE_URL,'iums/pr/onload'))+'}','enabled':'true','parameters':'','passExecutionContext':'true'})
p.patch('/systemforms('+fid+')',{'formxml':ET.tostring(form,encoding='unicode')})
p.post('/PublishXml',{'ParameterXml':'<importexportxml><entities><entity>new_purchaserequests</entity></entities><webresources><webresource>'+wid+'</webresource></webresources><appmodules><appmodule>'+app['appId']+'</appmodule></appmodules></importexportxml>'})
app['submissionLibrary']=name;app['submissionLibraryId']=wid;app['formEnhancements']='Create-time required fields; INR currency default/validation; Submitted-only choice; field permissions control administrator recovery flag visibility.'
app['validation']=p.get('/ValidateApp(AppModuleId='+app['appId']+')');assert app['validation']['AppValidationResponse']['ValidationSuccess'];p.save('app.deployment.json',app)
print('Submission form library and protected recovery control published and app revalidated.')
