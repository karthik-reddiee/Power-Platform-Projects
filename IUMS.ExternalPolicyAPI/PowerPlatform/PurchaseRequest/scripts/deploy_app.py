"""Create a separate model-driven purchase-request submission/admin app using supported APIs."""
import json,uuid,xml.etree.ElementTree as ET
from platform_api import Platform,ROOT,SOLUTION,ORG
p=Platform();h={'MSCRM.SolutionUniqueName':SOLUTION,'Prefer':'return=representation'}
m=json.loads((ROOT/'artifacts/schema.deployment.json').read_text())['tables']
sec=json.loads((ROOT/'artifacts/security.deployment.json').read_text())
GUID=lambda name:str(uuid.uuid5(uuid.NAMESPACE_URL,'iums/purchase-app/'+name))
def tag(parent,t,**attrs):return ET.SubElement(parent,t,{k:str(v) for k,v in attrs.items()})
def labels(parent,title):tag(tag(parent,'labels'),'label',description=title,languagecode='1033')
classes={'String':'{4273EDBD-AC1D-40d3-9FB2-095C621B552D}','Memo':'{E0DECE4B-6FC8-4a8f-A065-082708572369}','Lookup':'{270BD3DB-D9AF-4782-9025-509E298DEC0A}','Picklist':'{3EF39988-22BB-4f0b-BBBE-64B5A3748AEE}','Integer':'{C6D124CA-7EDA-4a60-AEA9-7FB8D318B68F}','Decimal':'{C3EFE0C3-0EC6-42be-8349-CBD9079DFD8E}','Money':'{533B9E00-756B-4312-95A0-DC888637AC78}','DateTime':'{5B773807-9FB2-42db-97C3-7A91EFF8ADFF}','Boolean':'{67FAC785-CD58-4f9f-ABB3-4B7DDC6ED5ED}'}
requestgroups=[('Request Details',['new_requesttitle','new_requestnumber','new_requestedby','new_purchasecategory','new_description','new_vendorname','new_requestedamount','transactioncurrencyid','new_requireddate','new_businessjustification','new_priority','new_submissionstate']),('Approval Progress',['new_approvalstatus','new_department','new_requiredlevels','new_currentlevel','new_managerapprovalstatus','new_financeapprovalstatus','new_directorapprovalstatus','new_submissiondate','new_approvaldeadline','new_finalapprovaldate','new_rejectionreason','new_managercomments','new_financecomments','new_directorcomments'])]
results={'forms':{},'views':{}};components=[]
for logical,meta in m.items():
 title=logical.replace('new_pr','PR ').replace('new_purchaserequests','Purchase Request')
 fields={a['LogicalName']:a for a in meta['Attributes']}
 if logical=='new_purchaserequests':groups=requestgroups
 else:groups=[('Details',[a['LogicalName'] for a in meta['Attributes'] if a.get('IsCustomAttribute') and a['AttributeType'] not in ['Virtual','Uniqueidentifier'] and a.get('AttributeOf') is None and a['LogicalName'] in fields])]
 form=ET.Element('form');tabs=tag(form,'tabs');tab=tag(tabs,'tab',name='Purchase_Main',id='{'+GUID(logical+'/tab')+'}',showlabel='true',expanded='true');labels(tab,title);cols=tag(tab,'columns');col=tag(cols,'column',width='100%');sections=tag(col,'sections')
 for idx,(heading,names) in enumerate(groups):
  section=tag(sections,'section',name='section_'+str(idx),id='{'+GUID(logical+'/section/'+str(idx))+'}',showlabel='true',showbar='true',columns='1',labelwidth='180',layout='varwidth');labels(section,heading);rows=tag(section,'rows')
  for name in names:
   if name not in fields:continue
   a=fields[name];kind=a['AttributeType']
   if kind not in classes:continue
   cell=tag(tag(rows,'row'),'cell',id='{'+GUID(logical+'/'+name)+'}',showlabel='true');labels(cell,(a.get('DisplayName',{}).get('UserLocalizedLabel') or {}).get('Label',name));tag(cell,'control',id=name,classid=classes[kind],datafieldname=name,disabled='true' if logical=='new_purchaserequests' and (idx>0 or name=='new_requestnumber') else 'false')
 fid=GUID(logical+'/form');data={'name':'PR — '+title,'objecttypecode':logical,'type':2,'formxml':ET.tostring(form,encoding='unicode'),'formactivationstate':1}
 existing=p.get('/systemforms?$select=formid&$filter=formid%20eq%20'+fid)['value']
 if existing:pass # Existing project-owned form is reused; run explicit form updates only when its definition changes.
 else:p.post('/systemforms',{'formid':fid,**data},headers=h)
 components.append({'@odata.type':'Microsoft.Dynamics.CRM.systemform','formid':fid});results['forms'][logical]=fid
 p.post('/AddSolutionComponent',{'ComponentId':fid,'ComponentType':60,'SolutionUniqueName':SOLUTION,'AddRequiredComponents':False})
 pk=meta['PrimaryIdAttribute'];primary=meta['PrimaryNameAttribute'];select=[primary]
 if logical=='new_purchaserequests':select+=['new_requestnumber','new_requestedamount','new_requireddate','new_approvalstatus','new_submissionstate']
 elif logical=='new_prapproverconfiguration':select+=['new_role','new_email','new_user','new_active','new_approvallevel']
 elif logical=='new_prapprovalpolicy':select+=['new_managerlimit','new_financelimit','new_currencycode','new_active']
 elif logical=='new_prapprovalhistory':select+=['new_purchaserequest','new_approvallevel','new_decision','new_approveremail','new_approvaldate']
 else:select+=['new_purchaserequest','new_phase','new_executionstatus','new_startedon']
 fetch=ET.Element('fetch',version='1.0',mapping='logical');entity=tag(fetch,'entity',name=logical)
 for name in [pk]+select:tag(entity,'attribute',name=name)
 tag(entity,'order',attribute='createdon',descending='true')
 if logical=='new_purchaserequests':tag(tag(entity,'filter',type='and'),'condition',attribute='ownerid',operator='eq-userid')
 otc=p.get("/EntityDefinitions(LogicalName='"+logical+"')?$select=ObjectTypeCode")['ObjectTypeCode']
 grid=ET.Element('grid',name='resultset',object=str(otc),jump=primary,select='1',icon='1',preview='1');row=tag(grid,'row',name='result',id=pk)
 for name in select:tag(row,'cell',name=name,width='180')
 vid=GUID(logical+'/view');data={'name':'PR — '+('My Purchase Requests' if logical=='new_purchaserequests' else title),'returnedtypecode':logical,'querytype':0,'fetchxml':ET.tostring(fetch,encoding='unicode'),'layoutxml':ET.tostring(grid,encoding='unicode')}
 existing=p.get('/savedqueries?$select=savedqueryid&$filter=savedqueryid%20eq%20'+vid)['value']
 if existing:pass # Preserve the verified project-owned view on retries.
 else:p.post('/savedqueries',{'savedqueryid':vid,**data},headers=h)
 p.post('/AddSolutionComponent',{'ComponentId':vid,'ComponentType':26,'SolutionUniqueName':SOLUTION,'AddRequiredComponents':False})
 components.append({'@odata.type':'Microsoft.Dynamics.CRM.savedquery','savedqueryid':vid});results['views'][logical]=vid
 print('Configured form and view:',logical,flush=True)
# Keep this sitemap separate from the existing IUMS app.
site=ET.Element('SiteMap');area=tag(site,'Area',Id='PR');labelsroot=tag(area,'Titles');tag(labelsroot,'Title',LCID='1033',Title='Purchasing')
for groupname,tables in [('Requests',['new_purchaserequests','new_prapprovalhistory']),('Administration',['new_prapproverconfiguration','new_prapprovalpolicy','new_prworkflowexecutionlog'])]:
 group=tag(area,'Group',Id='PR_'+groupname);tag(tag(group,'Titles'),'Title',LCID='1033',Title=groupname)
 for n in tables:tag(group,'SubArea',Id='PR_'+n,Entity=n)
sid=GUID('sitemap');sitebody={'sitemapname':'Purchase Request Management','sitemapnameunique':'new_PRPurchaseRequestsSiteMap','sitemapxml':ET.tostring(site,encoding='unicode')}
existing=p.get('/sitemaps?$select=sitemapid&$filter=sitemapid%20eq%20'+sid)['value']
if existing:p.patch('/sitemaps('+sid+')',sitebody)
else:p.post('/sitemaps',{'sitemapid':sid,**sitebody},headers=h)
components.append({'@odata.type':'Microsoft.Dynamics.CRM.sitemap','sitemapid':sid})
p.post('/AddSolutionComponent',{'ComponentId':sid,'ComponentType':62,'SolutionUniqueName':SOLUTION,'AddRequiredComponents':False})
existing=p.get("/appmodules?$select=appmoduleid,name,uniquename&$filter=uniquename%20eq%20'new_PurchaseRequestManagement'")['value']
if not existing:
 existing=[x for x in p.get('/appmodules/Microsoft.Dynamics.CRM.RetrieveUnpublishedMultiple()?$select=appmoduleid,name,uniquename')['value'] if x.get('uniquename')=='new_PurchaseRequestManagement']
if existing:app=existing[0]['appmoduleid']
else:
 created=p.post('/appmodules',{'name':'Purchase Request Management','uniquename':'new_PurchaseRequestManagement','webresourceid':'953b9fac-1e5e-e611-80d6-00155ded156f'},headers={'Prefer':'return=representation'})
 app=created.get('appmoduleid')
 if not app:app=created['entityId'].split('(')[1].split(')')[0]
p.post('/AddAppComponents',{'AppId':app,'Components':components})
p.post('/AddSolutionComponent',{'ComponentId':app,'ComponentType':80,'SolutionUniqueName':SOLUTION,'AddRequiredComponents':False})
for name in ['requesterRole','approverRole','operatorRole']:
 try:p.post('/appmodules('+app+')/appmoduleroles_association/$ref',{'@odata.id':ORG+'/api/data/v9.2/roles('+sec[name]['roleid']+')'})
 except RuntimeError as e:
  if 'duplicate' not in str(e).lower() and 'already' not in str(e).lower():raise
results['validation']=p.get('/ValidateApp(AppModuleId='+app+')')
results['appId']=app;results['appUrl']=ORG+'/main.aspx?appid='+app
p.save('app.deployment.json',results)
if not results['validation']['AppValidationResponse']['ValidationSuccess']:raise RuntimeError('App validation failed; inspect app.deployment.json')
p.post('/PublishXml',{'ParameterXml':'<importexportxml><entities>'+''.join('<entity>'+n+'</entity>' for n in m)+'</entities><sitemaps><sitemap>'+sid+'</sitemap></sitemaps><appmodules><appmodule>'+app+'</appmodule></appmodules></importexportxml>'})
print('Published model-driven app:',results['appUrl'],flush=True)
