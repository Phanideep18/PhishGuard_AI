# React + Vite

## Deploying to GitHub Pages

The GitHub Actions workflow builds and deploys this frontend whenever changes
are pushed to `main`. In the repository settings, open **Pages** and set the
build and deployment source to **GitHub Actions**. The site will be available
at `https://phanideep18.github.io/PhishGuard_AI/`.

GitHub Pages hosts static files only. To use live URL and QR scanning, deploy
the backend separately, then add a repository Actions variable named
`VITE_API_BASE_URL` with its public HTTPS URL under **Settings → Secrets and
variables → Actions → Variables**. Otherwise, use the frontend's Preview
Adapter.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
