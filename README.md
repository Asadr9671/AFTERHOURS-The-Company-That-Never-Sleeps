# AFTERHOURS™
An interactive architectural exhibition about a 24-hour marketing and sales operation. Scroll through six scenes, choose a stop on the timeline, or use **Enter experience** for guided playback. **Explore services** opens the exploded office. Select a floor using its model geometry or the numbered buttons.

## Install and run
Use Node.js 22 LTS and npm. From this directory:

```sh
npm ci
npm run dev
```

Open the local address printed by Next.js. The app uses Next.js App Router, TypeScript, Tailwind, Three.js, React Three Fiber, Drei, GSAP ScrollTrigger, Lenis and Framer Motion. All scene assets and fonts are served locally.

## Verification
```sh
npm run lint
npm run typecheck
npm run build
```

To exercise the production export in Chromium, serve `out/` over HTTP and run the Playwright suite in a second terminal:

```sh
python -m http.server 3100 --directory out
npx playwright install chromium
npm test
```

Set `CHROME_PATH` to use an existing Chromium executable, or `PREVIEW_URL` to test a different origin. The suite covers desktop, mobile, reduced motion, the timeline, service floors, expanded view, booking validation, the sample inquiry and ROI calculation. Opening screenshots are written under `test-results/`.

## Deployment
Run `npm ci` followed by `npm run build`. Deploy the contents of `out/` at the root of a static HTTPS host, including `_next/`, the icon and `assets/`. Preserve the emitted filenames. The Sites project identity and export directory are recorded in `.openai/hosting.json`.

## Data and interactions
- The inquiry simulator advances through four timed steps. A completed run increases the example morning totals during the current visit.
- ROI uses weekly task volume × minutes per task ÷ 60. Multiplying those hours by the hourly rate gives the estimated weekly labor value.
- The booking form checks the name and email, then saves the most recent simulated request to local browser storage under `afterhours-demo`. Submitting a request does not contact anyone or reserve a calendar slot. To clear it, remove that site-storage entry.
- The application does not require credentials. All activity figures are demonstration data.
- Reduced-motion and WebGL fallback modes use the supplied architectural renderings. Scene selection and floor descriptions remain available through standard buttons.

## Assets
The scene plates are WebP derivatives of the supplied collection 04 in the workspace images folder. The original procedural office is stored in `public/assets/office.glb`. Regenerate it with `python scripts/build-office.py` (Python standard library). Each of the five floors, employee groups, roof and signal paths is independently addressable. Instrument Serif and DM Sans are self-hosted with their SIL Open Font Licenses in `public/assets/`.

