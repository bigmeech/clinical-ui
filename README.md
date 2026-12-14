# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Railway development deployment

The Railway `ui` service builds with `deployment/Dockerfile.railway` (selected by
`RAILWAY_DOCKERFILE_PATH`) and runs the Node gateway in `deployment/server.mjs`.
The existing Docker Compose Dockerfile and nginx configuration are unchanged.

Set `UI_USERNAME` and `UI_PASSWORD` as Railway service variables, plus
`API_UPSTREAM=http://api.railway.internal:3000` and `PORT=8080`. The gateway refuses
to start without credentials and the upstream URL. Every UI, asset and API request
requires HTTP Basic authentication; `/healthz` exposes only a constant liveness
response. Publish only the UI HTTPS domain. The API and infrastructure remain on
Railway private networking. This is an access-controlled development deployment,
not a clinical production release.

The image builds with `VITE_API_URL=/`, so browser requests use the same HTTPS
origin. The gateway proxies `/api/` to the private API and removes the gateway
credentials before forwarding. Local `npm run dev` retains the existing
`VITE_API_URL` setting or localhost fallback. Environment files and local build
artifacts are excluded from Railway uploads and Docker build context.
