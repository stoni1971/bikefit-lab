# BikeFit Lab · Motion Studio V0.3
Independent static web app for cycling 2D movement analysis. Built from the V0.2 prototype and MediaPipe Tasks Vision 0.10.21 (Apache-2.0). No backend, API key or build step.

## Start
- Open GitHub Settings → Pages → Deploy from a branch → main → /(root) → Save.
- Once deployed, open the Pages URL. Use Demo testen to explore synthetic data, or select a real 15–30 s side-view video (MP4/H.264 recommended).
- Select visible body side and start the analysis. MediaPipe JS, WASM and model are downloaded from external CDNs. Video frames are processed in the browser.
- Save an actual measurement locally, then analyse a second video on the same bike and side to compare. JSON export includes individual samples and setup. Demo results cannot be saved as real measurements.

## Limits
2D projected angles depend on camera perspective and landmark confidence. The maximum knee extension is not a measured bottom-dead-centre angle. No validated fit targets or automatic hardware changes. Not a substitute for a professional fit. Local browser storage is not synchronised. Synthetic demo is not an AI result.

## Basis
[MediaPipe](https://github.com/google-ai-edge/mediapipe) — Apache-2.0. Model: Pose Landmarker Full float16, v1.
