# Power Platform Projects

A collection of Microsoft Power Platform and insurance underwriting projects, from reusable Dataverse components to full web experiences and exported portal solutions.

<p align="center">
  <strong>Build · Extend · Integrate</strong><br>
  Power Apps&nbsp; | &nbsp;Dataverse&nbsp; | &nbsp;Power Pages&nbsp; | &nbsp;.NET&nbsp; | &nbsp;React
</p>

## Projects

| Project | What it contains | Main technologies |
|---|---|---|
| [Broker Validation Plugin](BrokerValidationPlugin/) | Dataverse plug-in and accompanying tests for broker validation workflows. | C#, Dataverse SDK |
| [IUMS PCF](IUMS-PCF/) | Power Apps Component Framework control for the IUMS solution. | TypeScript, PCF |
| [IUMS Underwriter Portal](IUMS-Underwriter-Portal/) | Underwriting workspace for submissions, risk records, documents, and policies backed by Dataverse. | React, TypeScript, Power Apps, Dataverse |
| [IUMS Underwriting Workbench](IUMS-Underwriting-Workbench/) | Underwriting workbench project and its implementation notes. | Power Platform |
| [IUMS External Policy API](IUMS.ExternalPolicyAPI/) | ASP.NET Core API for external policy and Dataverse integrations. | C#, .NET, Dataverse |
| [Power Pages Test Solution](PowerpagesTestSln_1_0_0_1/) | Exported Power Pages solution components and site assets. | Power Pages, Dataverse |

## Getting started

Each project is self-contained. Open its folder for project-specific source, configuration, and any local documentation. Projects with a `package.json` can be installed with `npm install`; .NET projects can be restored with `dotnet restore`.

Power Platform projects may require access to a configured Dataverse environment and the relevant Microsoft Power Platform tools. Keep environment-specific values and credentials outside source control.

## Repository hygiene

Dependencies, build output, local environment files, signing keys, and local Power Apps CLI settings are excluded through the root `.gitignore`. Use the lockfiles and project configuration in each folder to reproduce the development setup.
