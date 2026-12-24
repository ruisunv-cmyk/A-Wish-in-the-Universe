# A Wish in the Universe

An immersive birthday experience built with React, TypeScript, Three.js and React Three Fiber.

## Run locally

    npm install
    npm run dev

## Production build

    npm run build
    npm run preview

## Experience
- Animated 3D cake, candle flames, warm lighting and ambient gold particles
- Candle-blowing interaction using microphone input, with tap fallback
- Candle extinguishing transition with rising procedural smoke particles
- Local photo selection (processed in the browser; not uploaded)
- GPU shader photo formation from a dispersed particle cloud
- Mouse-proximity particle disintegration and automatic return to the image
- Optional local background music upload with playback control
- Editable birthday message and replay flow
- Responsive cinematic layout
- GitHub Actions deployment workflow for GitHub Pages

## Personal media
Photo and music files are selected locally in the browser. Do not commit personal media to this public repository. For a live deployment, provide photo/music at runtime or use a private asset service.

## Deployment
In GitHub, open Settings → Pages and select GitHub Actions as the build and deployment source. The workflow runs on pushes to main.
