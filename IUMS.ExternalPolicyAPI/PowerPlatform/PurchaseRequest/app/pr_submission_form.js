/* Native model-driven form behavior; authorization remains enforced by Dataverse roles/profiles. */
var PR = window.PR || {};
PR.Submission = (function () {
  'use strict';
  var currencyByForm = new WeakMap();
  var businessFields = ['new_requesttitle', 'new_requestedby', 'new_purchasecategory', 'new_description',
    'new_vendorname', 'new_requestedamount', 'transactioncurrencyid', 'new_requireddate',
    'new_businessjustification', 'new_priority'];
  function onLoad(executionContext) {
    var form = executionContext.getFormContext();
    var creating = form.ui.getFormType() === 1;
    var state = form.getAttribute('new_submissionstate');
    var stateControl = form.getControl('new_submissionstate');
    if (creating) {
      [0, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (n) { if (stateControl) stateControl.removeOption(100000000 + n); });
      if (state) { state.setValue(100000001); state.setSubmitMode('always'); }
      ['new_requesttitle', 'new_requestedby', 'new_purchasecategory', 'new_requestedamount',
        'new_requireddate', 'new_businessjustification'].forEach(function (name) {
        var attribute = form.getAttribute(name); if (attribute) attribute.setRequiredLevel('required');
      });
      form.data.entity.addOnSave(function (eventContext) {
        var amount = form.getAttribute('new_requestedamount').getValue();
        var currency = form.getAttribute('transactioncurrencyid').getValue();
        var inr = currencyByForm.get(form);
        if (!(amount > 0) || !inr || !currency || currency[0].id.replace(/[{}]/g, '').toLowerCase() !== inr.toLowerCase()) {
          eventContext.getEventArgs().preventDefault();
          form.ui.setFormNotification('Enter an amount greater than zero and use Indian Rupee (INR) currency before submitting.', 'ERROR', 'pr_validation');
        } else form.ui.clearFormNotification('pr_validation');
      });
      Xrm.WebApi.retrieveMultipleRecords('transactioncurrency', "?$select=transactioncurrencyid,currencyname&$filter=isocurrencycode eq 'INR' and statecode eq 0").then(function (result) {
        if (result.entities.length !== 1) {
          form.ui.setFormNotification('Indian Rupee currency is not uniquely configured. Contact the purchase administrator.', 'ERROR', 'pr_currency'); return;
        }
        var row = result.entities[0]; currencyByForm.set(form, row.transactioncurrencyid);
        var attribute = form.getAttribute('transactioncurrencyid');
        if (attribute) { attribute.setValue([{ id: row.transactioncurrencyid, name: row.currencyname, entityType: 'transactioncurrency' }]); attribute.setSubmitMode('always'); }
      }, function () { form.ui.setFormNotification('Currency information could not be loaded. Reload the form or contact the purchase administrator.', 'ERROR', 'pr_currency'); });
    } else {
      if (stateControl) stateControl.setDisabled(true);
      var current = state && state.getValue();
      if ([100000001, 100000002, 100000003, 100000004, 100000005].indexOf(current) >= 0) {
        businessFields.forEach(function (name) { var control = form.getControl(name); if (control) control.setDisabled(true); });
      }
    }
    var recovery = form.getAttribute('new_recoveryrequested');
    var recoveryControl = form.getControl('new_recoveryrequested');
    if (recoveryControl) recoveryControl.setVisible(!creating && !!recovery && recovery.getUserPrivilege().canUpdate && [100000006, 100000007, 100000008].indexOf(current) >= 0);
  }
  return { onLoad: onLoad };
}());
