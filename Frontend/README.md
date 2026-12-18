# Survey Campaign Builder

A React + Vite frontend implementation of the AppVersal Simplified Survey Campaign Builder assignment.

## Features
- Content and Styling editor tabs
- Dynamic question count (1–20), question editing and deletion
- Add/delete answer options with minimum two-option validation
- Single-select and multiple-select answer types
- Additional comments toggle
- Mock conditional logic rules
- Configurable submit button text
- Optional Thank You page with image/GIF/JSON media upload
- Live mobile preview that updates immediately
- Appearance, typography, options, comments, CTA, cross button and Thank You styling controls
- Export current survey configuration as JSON

## Tech stack
- React 18
- JavaScript
- Vite
- CSS
- Lucide React icons
- Lottie React dependency

## Requirements
- Node.js 18 or newer
- npm
- VS Code (recommended)

## Setup
1. Extract the ZIP file.
2. Open the `survey-campaign-builder` folder in VS Code.
3. Open Terminal > New Terminal.
4. Run:

   ```bash
   npm install
   npm run dev
   ```

5. Open the local URL printed by Vite, usually `http://localhost:5173`.

## Production build
```bash
npm run build
npm run preview
```

## Folder structure
```text
survey-campaign-builder/
├── public/
├── src/
│   ├── App.jsx
│   ├── defaultConfig.js
│   ├── main.jsx
│   └── styles.css
├── index.html
├── package.json
└── vite.config.js
```

## Notes / assignment scope
- The assignment is frontend-focused; no backend or database is required by the supplied PDF.
- Conditional logic is a mock UI/configuration implementation.
- The uploaded media is held in browser memory for the current session; it is not uploaded to a server.
- The configuration can be downloaded as `survey-campaign.json`.
- A Lottie JSON file can be selected, but a full Lottie animation preview requires parsing the JSON data before passing it to the Lottie player. Image and GIF previews work directly.
- Cross icon style selection and some fine-grained design fields are represented in the editor; the starter can be extended further to match every individual PDF control exactly.

## Deployment
Push the project to GitHub, then import the repository into Vercel. Use the default Vite settings:
- Build command: `npm run build`
- Output directory: `dist`
