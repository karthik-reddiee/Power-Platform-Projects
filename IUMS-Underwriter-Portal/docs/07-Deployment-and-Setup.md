# Deployment and Setup

## Prerequisites

- Node.js compatible with the checked-in Vite/TypeScript toolchain.
- npm.
- Power Apps CLI (`pa`) and PAC CLI as required by the Power Apps environment.
- Access to the IUMS Power Platform environment and Dataverse security roles.
- Authenticated Microsoft account; never commit credentials, tokens or secrets.

## Environment configuration

`power.config.json` identifies the Code App and Dataverse connector. The checked-in environment ID is `c3a11860-6317-e2da-89c6-a35845dfcb0d`; the local app URL is `http://localhost:3000`. Environment changes should be made through supported Power Apps tooling, not by hardcoding credentials in React code.

## Local development

```bash
npm install
OPENSSL_CONF=/dev/null npm run dev
```

The Power Apps Vite plugin prints the Power Apps local-player URL. When using the CLI directly, `./node_modules/.bin/pa app run` starts the local Code App integration using the existing configuration. Use the already authenticated target environment and do not start duplicate Vite servers.

## Validation commands

```bash
OPENSSL_CONF=/dev/null npm run lint
OPENSSL_CONF=/dev/null npm run build
OPENSSL_CONF=/dev/null npm run preview
```

`build` runs TypeScript project compilation followed by `vite build`. `lint` runs ESLint across the repository. The OpenSSL override is required in the current local setup; if it is not required on another machine, omit it.

## Power Apps Code App deployment

This project is deployed as a Power Apps Code App through the Power Apps CLI. Ordinary static hosting is not equivalent: the Code App must be associated with the Power Platform environment and its Dataverse data sources must be available through the Power Apps runtime.

The installed CLI version is `1.4.1`. It supports `pa app push`; it does not expose a separate `pa app publish` command.

Before pushing:

1. Authenticate with the supported Power Apps/PAC CLI sign-in flow.
2. Select or verify the intended environment. The checked-in configuration targets environment ID `c3a11860-6317-e2da-89c6-a35845dfcb0d`.
3. Confirm the app settings and data-source configuration from the project directory:

```bash
OPENSSL_CONF=/dev/null ./node_modules/.bin/pa app get-settings --json
```

4. Build the production bundle:

```bash
OPENSSL_CONF=/dev/null npm run build
```

5. Push the Code App to the intended solution:

```bash
OPENSSL_CONF=/dev/null ./node_modules/.bin/pa app push --solution-id <SOLUTION_ID>
```

Replace `<SOLUTION_ID>` with the GUID of the approved target solution. Omitting `--solution-id` allows the CLI to use its preferred solution, which must be verified before deployment.

The current `power.config.json` has `appId: null`, so the first push must create or associate the Code App in the target environment. Do not assume that a successful Vite build has published the app. After pushing, verify the resulting Code App in the target environment and confirm its Dataverse permissions with a non-destructive runtime check.

Future updates use the same process: pull the approved source revision, install dependencies, run the build, then run `pa app push` against the same environment and solution. Do not use Azure Static Web Apps or Azure App Service unless a separate hosting requirement is introduced; neither replaces Power Apps Code App publishing for this project.

## Production considerations

The app must run inside the Power Apps player so the configured OAuth Dataverse connection is available. Verify environment, connector permissions and data-source registration before testing writes. Do not publish or deploy from a local development task without an approved release process.
