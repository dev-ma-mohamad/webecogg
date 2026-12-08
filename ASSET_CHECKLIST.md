# NOVA 3D STORE — asset checklist

Status as of 2026-12-08. Nothing has been downloaded yet: the build environment
cannot reach asset sites (shell downloads refused, only search and page reads work).

Integration is ready: `models.js` loads `models/<product>.glb` with GLTFLoader.
If a file is missing, the viewer shows a visible "Placeholder model" note.

| Product | Required 3D model | Required images | Candidate source | License (verified) | Download | Integration |
|---|---|---|---|---|---|---|
| Gaming headphones | models/headphones.glb | front, side, back | Sketchfab "Headphone" by RPSebb (sketchfab.com/3d-models/headphone-5348e229f87f4dc581cfc4dd84aff2e3) | Unclear: only "Free Standard", no CC type, commercial use not stated | Not downloaded | Ready, pending license check |
| Sneakers | models/sneakers.glb | front, side, back | Sloyd "Sneaker" by ShaderSculptor (sloyd.ai/free-3d-models/model/sneaker-bsvvqs9l) | CC BY 4.0, commercial use allowed, credit required | Not downloaded | Ready; style looks stylized, not photoreal |
| All other 16 products | models/<product>.glb | front, side, back | No verified source yet | — | Not started | Placeholder (procedural) |
| Environment lighting | assets/hdri/studio.hdr (optional) | — | Poly Haven (polyhaven.com/license) | CC0, commercial use allowed, no attribution | Not downloaded | Not yet wired (RoomEnvironment used) |

## Notes
- Poly Haven is CC0 but its public catalogue was not confirmed to include the product models needed here.
- Product photos for the gallery are currently rendered from the 3D models at runtime, not from image files.
- Do not add any asset whose license has not been verified on its own page.
