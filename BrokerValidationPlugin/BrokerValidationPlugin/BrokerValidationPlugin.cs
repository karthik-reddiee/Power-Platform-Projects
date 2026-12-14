using System;
using Microsoft.Xrm.Sdk;

namespace BrokerValidationPlugin
{
public class BrokerValidationPlugin : IPlugin
{
public void Execute(IServiceProvider serviceProvider)
{
ITracingService tracingService =
(ITracingService)serviceProvider.GetService(
typeof(ITracingService));

        IPluginExecutionContext context =
            (IPluginExecutionContext)serviceProvider.GetService(
                typeof(IPluginExecutionContext));
        tracingService.Trace("BrokerValidationPlugin execution started.");
        if (context.MessageName != "Create" ||
            context.PrimaryEntityName != "new_brokers")
        {
            tracingService.Trace("Unexpected message or entity. Exiting.");
            return;
        }
        if (!context.InputParameters.Contains("Target") ||
            !(context.InputParameters["Target"] is Entity))
        {
            tracingService.Trace("Target entity is missing or invalid.");
            return;
        }
        Entity broker = (Entity)context.InputParameters["Target"];
        string brokerName =
            broker.GetAttributeValue<string>("new_brokername");
        if (string.IsNullOrWhiteSpace(brokerName))
        {
            tracingService.Trace("Broker name validation failed.");
            throw new InvalidPluginExecutionException(
                "Broker Name is required.");
        }
        tracingService.Trace("Broker name validation successful.");
    }
}

}