# CampusInk — Universal Smart Printing Ecosystem

Interactive 3D launch website for **CampusInk** (*Scan. Upload. Print.*).

## Local Development

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Key Features

- Persistent Three.js 3D laboratory with procedural composite flagship printer, unibody laptop, smartphone, USB cable, curved data streams, custom GLSL scan laser & wireless wave shaders, and `RoomEnvironment` PBR reflections.
- Cinematic particle-to-QR-to-logo intro preloader with progress readout and Skip Intro button (plays once per session).
- Seven scroll-driven 3D storytelling scenes (`Connect`, `Generate`, `Scan`, `Upload`, `Customize`, `Print`, `Reset`).
- Ten-part interactive **Exploded View** printer inspection with projected labels and Assemble / Explode controls.
- Full working browser-only **Interactive Demo** pairing simulated CampusInk Desktop and Smartphone Browser views.
- Interactive 3D **Compatibility Showroom** switching smoothly between 7 unbranded printer archetypes.
- Centralized release metadata in `src/config/downloads.ts`. No fake `.exe` installer is bundled; update `isAvailable: true` after placing the signed build at `/public/downloads/CampusInk-Setup.exe`.

## Deployment

Ready for **Netlify** (`netlify.toml`) and **Vercel** (`vercel.json`).
