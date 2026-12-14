using System;
using Microsoft.Xrm.Sdk;
using Moq;
using Xunit;
using Plugin = BrokerValidationPlugin.BrokerValidationPlugin;

namespace BrokerValidationPlugin.Tests;

public class BrokerValidationPluginTests
{
    [Fact]
    public void Execute_WithValidBrokerName_DoesNotThrowAndTracesSuccess()
    {
        var tracing = new Mock<ITracingService>();
        var context = CreateContext("Create", "new_brokers",
            new Entity("new_brokers") { ["new_brokername"] = "ABC Insurance" });

        Execute(context, tracing);

        tracing.Verify(t => t.Trace("Broker name validation successful."), Times.Once);
    }

    [Fact]
    public void Execute_WithEmptyBrokerName_ThrowsRequiredMessageAndTracesFailure()
    {
        var tracing = new Mock<ITracingService>();
        var context = CreateContext("Create", "new_brokers",
            new Entity("new_brokers") { ["new_brokername"] = string.Empty });

        var exception = Assert.Throws<InvalidPluginExecutionException>(
            () => Execute(context, tracing));

        Assert.Equal("Broker Name is required.", exception.Message);
        tracing.Verify(t => t.Trace("Broker name validation failed."), Times.Once);
    }

    [Fact]
    public void Execute_WithMissingBrokerName_ThrowsRequiredMessage()
    {
        var tracing = new Mock<ITracingService>();
        var context = CreateContext("Create", "new_brokers", new Entity("new_brokers"));

        var exception = Assert.Throws<InvalidPluginExecutionException>(
            () => Execute(context, tracing));

        Assert.Equal("Broker Name is required.", exception.Message);
    }

    [Fact]
    public void Execute_WithWhitespaceBrokerName_ThrowsRequiredMessage()
    {
        var tracing = new Mock<ITracingService>();
        var context = CreateContext("Create", "new_brokers",
            new Entity("new_brokers") { ["new_brokername"] = "   " });

        var exception = Assert.Throws<InvalidPluginExecutionException>(
            () => Execute(context, tracing));

        Assert.Equal("Broker Name is required.", exception.Message);
    }

    [Fact]
    public void Execute_WithDifferentMessage_DoesNotValidate()
    {
        var tracing = new Mock<ITracingService>();
        var context = CreateContext("Update", "new_brokers",
            new Entity("new_brokers"));

        Execute(context, tracing);

        tracing.Verify(t => t.Trace("Unexpected message or entity. Exiting."), Times.Once);
        tracing.Verify(t => t.Trace("Broker name validation failed."), Times.Never);
    }

    [Fact]
    public void Execute_WithDifferentEntity_DoesNotValidate()
    {
        var tracing = new Mock<ITracingService>();
        var context = CreateContext("Create", "accounts", new Entity("accounts"));

        Execute(context, tracing);

        tracing.Verify(t => t.Trace("Unexpected message or entity. Exiting."), Times.Once);
        tracing.Verify(t => t.Trace("Broker name validation failed."), Times.Never);
    }

    [Fact]
    public void Execute_WithMissingTarget_ExitsSafelyAndTraces()
    {
        var tracing = new Mock<ITracingService>();
        var context = CreateContext("Create", "new_brokers", null);

        Execute(context, tracing);

        tracing.Verify(t => t.Trace("Target entity is missing or invalid."), Times.Once);
    }

    private static IPluginExecutionContext CreateContext(
        string messageName,
        string primaryEntityName,
        Entity? target)
    {
        var context = new Mock<IPluginExecutionContext>();
        context.SetupGet(c => c.MessageName).Returns(messageName);
        context.SetupGet(c => c.PrimaryEntityName).Returns(primaryEntityName);

        var parameters = new ParameterCollection();
        if (target is not null)
        {
            parameters["Target"] = target;
        }

        context.SetupGet(c => c.InputParameters).Returns(parameters);
        return context.Object;
    }

    private static void Execute(
        IPluginExecutionContext context,
        Mock<ITracingService> tracing)
    {
        var serviceProvider = new Mock<IServiceProvider>();
        serviceProvider
            .Setup(p => p.GetService(typeof(ITracingService)))
            .Returns(tracing.Object);
        serviceProvider
            .Setup(p => p.GetService(typeof(IPluginExecutionContext)))
            .Returns(context);

        new Plugin().Execute(serviceProvider.Object);
    }
}
