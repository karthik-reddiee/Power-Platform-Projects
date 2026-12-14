using Microsoft.AspNetCore.Mvc;
using Microsoft.PowerPlatform.Dataverse.Client;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;

namespace IUMS.ExternalPolicyAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ExternalPoliciesController : ControllerBase
    {
        private readonly ServiceClient _dataverseClient;

        public ExternalPoliciesController(ServiceClient dataverseClient)
        {
            _dataverseClient = dataverseClient;
        }

        // GET: Retrieve policies for an Insured Account
        [HttpGet("by-insured-account/{accountId}")]
        public IActionResult GetPoliciesByInsuredAccount(Guid accountId)
        {
            try
            {
                var query = new QueryExpression("new_externalpolicies")
                {
                    ColumnSet = new ColumnSet(
                        "new_externalpoliciesid",
                        "new_policyname",
                        "new_policynumber",
                        "new_policytype",
                        "new_policystatus",
                        "new_effectivedate",
                        "new_expirydate",
                        "new_premiumamount",
                        "new_coverageamount",
                        "new_deductibleamount",
                        "new_insuredaccount"
                    )
                };

                query.Criteria.AddCondition(
                    "new_insuredaccount",
                    ConditionOperator.Equal,
                    accountId
                );

                var records = _dataverseClient.RetrieveMultiple(query);

                var policies = records.Entities.Select(policy => new
                {
                    PolicyId = policy.Id,
                    PolicyName = policy.GetAttributeValue<string>("new_policyname"),
                    PolicyNumber = policy.GetAttributeValue<string>("new_policynumber"),
                    PolicyType = policy.GetAttributeValue<OptionSetValue>("new_policytype")?.Value,
                    PolicyStatus = policy.GetAttributeValue<OptionSetValue>("new_policystatus")?.Value,
                    EffectiveDate = policy.GetAttributeValue<DateTime?>("new_effectivedate"),
                    ExpiryDate = policy.GetAttributeValue<DateTime?>("new_expirydate"),
                    PremiumAmount = policy.GetAttributeValue<Money>("new_premiumamount")?.Value,
                    CoverageAmount = policy.GetAttributeValue<Money>("new_coverageamount")?.Value,
                    DeductibleAmount = policy.GetAttributeValue<Money>("new_deductibleamount")?.Value,
                    InsuredAccountId = policy.GetAttributeValue<EntityReference>("new_insuredaccount")?.Id
                });

                return Ok(policies);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    Message = "Failed to retrieve policies.",
                    Error = ex.Message
                });
            }
        }

        // PUT: Update an existing policy
        [HttpPut("{policyId}")]
        public IActionResult UpdatePolicy(Guid policyId, [FromBody] UpdatePolicyRequest request)
        {
            try
            {
                var policy = new Entity("new_externalpolicies", policyId);

                if (request.PolicyName != null)
                    policy["new_policyname"] = request.PolicyName;

                if (request.PolicyNumber != null)
                    policy["new_policynumber"] = request.PolicyNumber;

                if (request.PolicyType.HasValue)
                    policy["new_policytype"] = new OptionSetValue(request.PolicyType.Value);

                if (request.PolicyStatus.HasValue)
                    policy["new_policystatus"] = new OptionSetValue(request.PolicyStatus.Value);

                if (request.EffectiveDate.HasValue)
                    policy["new_effectivedate"] = request.EffectiveDate.Value;

                if (request.ExpiryDate.HasValue)
                    policy["new_expirydate"] = request.ExpiryDate.Value;

                if (request.PremiumAmount.HasValue)
                    policy["new_premiumamount"] = new Money(request.PremiumAmount.Value);

                if (request.CoverageAmount.HasValue)
                    policy["new_coverageamount"] = new Money(request.CoverageAmount.Value);

                if (request.DeductibleAmount.HasValue)
                    policy["new_deductibleamount"] = new Money(request.DeductibleAmount.Value);

                _dataverseClient.Update(policy);

                return Ok(new
                {
                    Message = "Policy updated successfully in Dataverse.",
                    PolicyId = policyId
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    Message = "Failed to update policy.",
                    Error = ex.Message
                });
            }
        }
    }

    public class UpdatePolicyRequest
    {
        public string? PolicyName { get; set; }
        public string? PolicyNumber { get; set; }
        public int? PolicyType { get; set; }
        public int? PolicyStatus { get; set; }
        public DateTime? EffectiveDate { get; set; }
        public DateTime? ExpiryDate { get; set; }
        public decimal? PremiumAmount { get; set; }
        public decimal? CoverageAmount { get; set; }
        public decimal? DeductibleAmount { get; set; }
    }
}