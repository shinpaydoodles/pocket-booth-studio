# Pocket Booth

A responsive, browser-based photobooth styled like a pocket camera. Choose a three- or four-shot strip, a four- or six-shot grid, or a single instant print. Each layout supports 48 frames across Christmas, Classic, Playtime, Nature, Party, and Timeless. Choose a collection under **Frame design** or browse all eight pages using the arrows. The browser remembers the selected frame.

Start the camera and press the shutter to capture a sequence. The timer cycles through three seconds, five seconds, and instant capture. The upload button accepts existing photos. Once the roll fills, the booth animates the finished print and offers a full-resolution PNG download. Close the print tray to try a different frame with the same photos.

Solo photos are processed on the device. Finished prints are stored in the browser's IndexedDB and can be reopened under **My prints**. Browser data clearing also clears the gallery. The sound toggle is remembered locally, and animation respects reduced-motion preferences.

Use **Share** in the studio to copy the public booth link or let a friend scan the QR code. After downloading a print, you can send the PNG through the device share menu or copy it into a chat on supported browsers. The QR code and copied link always open the public studio. They contain no photos or room credentials. If the public domain changes, update the URL in `share.js` and regenerate `assets/share-qr.svg` with the included `qrcode` package.

## Run locally

Serve this directory with any static HTTP server. For example, run `python -m http.server 8000` and open `http://localhost:8000`. Camera access needs HTTPS on a public host or localhost during development. The static server supports the solo studio and group design preview.

## Assets

The viewfinder uses original generated pixel-art landscapes. The frame patterns, camera artwork, and synthesized sounds are defined in the project. Pixelify Sans and DM Sans are bundled with their SIL Open Font Licenses in `assets/`.

## Group booth

Open Group booth to combine portraits from 2–10 people. Choose one to three poses per person, arrange the portraits, and set the greeting, message, names, colors, and decorations. Pick from 30 designs in Christmas, Playtime, Nature, Party, and Timeless. Group size and pose count are fixed on creation. Other design settings can be changed by the host.

Share the group link for open places. Each person chooses a spot and receives a reusable personal URL. A named invite or an invite copied from the host panel reserves a participant entry. Its holder can choose any open spot. To participate as the host, use Open on an invite. Save the private host URL for managing the booth.

Links grant access to anyone who holds them. Group submissions are stored online until removed. Participants can leave their spot to remove their photos. Hosts can reset an invitation or delete the booth. Downloads are generated locally. The My booths list is stored in the current browser.

### Shared room setup

Use Node.js 24 and `npm ci`. Apply [schema.sql](schema.sql) to a dedicated Neon Postgres database. Set `BOOTH_DATABASE_URL` in the server environment and use `npx vercel dev` for the full application. Keep credentials outside version control. The Vercel function in `api/room.js` validates each room capability and uses a revision check for concurrent writes.

## External phone camera

Select **External camera** above the solo preview or after claiming a Group Booth spot. Scan the QR code with a phone and tap **Connect camera**. Keep the phone page open. Either device can trigger the shutter. In Group Booth, review or retake your photo before choosing **Add to print**. Disconnect on either screen to stop sharing.

A three-minute, single-use link pairs the browsers. The signaling endpoint stores WebRTC connection descriptions in the separate `camera_pairs` table. It removes them after negotiation or cancellation and clears expired entries on the next pairing request. The video travels directly between the browsers. The connection uses STUN for network discovery and requires a network that allows direct WebRTC connections. Use the same Wi-Fi if pairing fails. For existing installations, apply only the `camera_pairs` statements from the schema.
