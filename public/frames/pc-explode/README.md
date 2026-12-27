# PC Explode Frame Sequence

Place your 3–5 second studio transition video (`pc-explode.mp4` at `#FAFAFA` white background, locked camera, no text) in the project root and run:

```bash
npm run frames:extract
```

Or run `ffmpeg` directly:

```bash
mkdir -p public/frames/pc-explode
ffmpeg -i pc-explode.mp4 -vf "fps=18,scale=1280:-1" -q:v 82 public/frames/pc-explode/frame_%03d.webp
```

This generates `frame_001.webp` through `frame_075.webp` for `<PCExplodeCanvas />`. Until those frames are added, the homepage gracefully falls back to the static Hero and Exploded PC renders.
