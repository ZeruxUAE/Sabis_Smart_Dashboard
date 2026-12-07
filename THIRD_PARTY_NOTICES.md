# Third-party notices

This extension bundles the following libraries locally so the Manifest V3 content script does not depend on remote CDNs:

- Three.js 0.187.0 — MIT License — https://github.com/mrdoob/three.js
- Lenis 1.3.30 — MIT License — https://github.com/darkroomengineering/lenis
- GSAP 3.15.1 — GreenSock Standard License — https://gsap.com/standard-license/

The extension uses the libraries only as runtime animation/rendering dependencies. No external 3D model, texture, font, or audio asset is required for the shader sandbox; the scene geometry and shader effects are generated procedurally from live dashboard data.
