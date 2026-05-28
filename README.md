# Cost of Inaction Calculator

A lightweight Preact + TypeScript web app that guides a user through an 8-step interview, estimates the financial cost of staying with the status quo, and generates executive-ready outputs.

Repository:
[https://github.com/Mustoline/Cost-of-inaction-calculator](https://github.com/Mustoline/Cost-of-inaction-calculator)

Live site:
[https://mustoline.github.io/Cost-of-inaction-calculator/](https://mustoline.github.io/Cost-of-inaction-calculator/)

## What This Project Does

- Runs an 8-question calculator flow
- Estimates revenue at risk based on the interview answers
- Produces a concise conclusion and recommendation overview
- Exports results as Markdown, PDF, and PowerPoint

## Requirements

To run this project locally, you need:

- Node.js
- npm

This project was tested locally with:

- Node.js `v24.14.0`
- npm `11.12.1`

If you use a different recent Node.js version, it will likely still work, but the versions above are the known-good setup for this repo.

## Install Node.js And npm

If `node` and `npm` are not installed yet, use the setup path for your operating system.

### macOS

The simplest path on macOS is Homebrew.

First, check whether they are already available:

```bash
node -v
npm -v
```

If those commands fail, install the required tooling:

1. Install the Xcode Command Line Tools:

```bash
xcode-select --install
```

2. Install Homebrew if you do not already have it:

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

3. Install Node.js, which also installs `npm`:

```bash
brew install node
```

4. Verify the installation:

```bash
node -v
npm -v
```

### Windows

On Windows, the simplest path is `winget`.

First, check whether Node.js and npm are already available in PowerShell:

```powershell
node -v
npm -v
```

If those commands fail, install Node.js:

```powershell
winget install OpenJS.NodeJS
```

After installation, close and reopen PowerShell, then verify:

```powershell
node -v
npm -v
```

If `winget` is not available on your machine, install Node.js from the official website:

[https://nodejs.org/](https://nodejs.org/)

Then reopen PowerShell and run:

```powershell
node -v
npm -v
```

## Install Dependencies

Once Node.js and npm are installed, from the project root run:

```bash
npm install
```

## Run Locally

Start the development server with:

```bash
npm run dev -- --host 127.0.0.1 --port 4173
```

Then open:

[http://127.0.0.1:4173](http://127.0.0.1:4173)

If port `4173` is already in use, Vite will usually choose the next available port and print the new URL in the terminal.

## Build for Production

Create a production build with:

```bash
npm run build
```

This outputs the compiled app to:

- `dist/`

## Preview the Production Build

After building, you can preview the production version locally with:

```bash
npm run preview
```

Then open:

[http://127.0.0.1:4173](http://127.0.0.1:4173)

## Deployment

This project is set up to publish to GitHub Pages from the `gh-pages` branch.

To build and publish the live site, run:

```bash
npm run deploy:pages
```

That command:

- builds the app with the correct GitHub Pages base path
- copies the production files into the `gh-pages` branch
- pushes the updated branch to GitHub

The expected production URL is:

[https://mustoline.github.io/Cost-of-inaction-calculator/](https://mustoline.github.io/Cost-of-inaction-calculator/)

## Available Scripts

- `npm run dev`
  Starts the Vite development server.
- `npm run build`
  Runs TypeScript compilation and creates a production build.
- `npm run preview`
  Serves the production build locally.
- `npm run deploy:pages`
  Builds and publishes the site to the `gh-pages` branch for GitHub Pages.

## Export Outputs

The app supports three export formats from the results screen:

- Markdown
- PDF
- PowerPoint

These exports are generated client-side in the browser, so no backend is required for local use.

## Project Structure

- `src/`
  Application source code
- `src/lib/export-report.ts`
  Markdown, PDF, and PowerPoint export logic
- `src/screens/`
  Wizard and results screens
- `dist/`
  Production build output

## Notes

- The app uses Vite with a Rollup WASM override to avoid the native Rollup binary issue encountered on this machine.
- `node_modules/` and `dist/` are generated locally and should not be edited directly.
