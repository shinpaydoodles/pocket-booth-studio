# Pocket Booth

A responsive, browser-based photobooth styled like a lavender pocket camera. Choose a three- or four-shot strip, a four- or six-shot grid, or a single instant print. Each layout supports twelve patterned frames.

Start the camera and press the shutter to capture a sequence. The timer cycles through three seconds, five seconds, and instant capture. The upload button accepts existing photos. Once the roll fills, the booth animates the finished print and offers a full-resolution PNG download. Close the print tray to try a different frame with the same photos.

Photos are processed on the device. Finished prints are stored in the browser's IndexedDB and can be reopened under **My prints**. Browser data clearing also clears the gallery. The sound toggle is remembered locally, and animation respects reduced-motion preferences.

## Run locally

Serve this directory with any static HTTP server. For example, run `python -m http.server 8000` and open `http://localhost:8000`. Camera access needs HTTPS on a public host or localhost during development. The site has no build step, API keys, or server-side dependencies.

## Assets

The viewfinder uses an original generated pixel-art landscape. The frame patterns, camera artwork, and synthesized sounds are defined in the project. Pixelify Sans and DM Sans are bundled with their SIL Open Font Licenses in `assets/`.
