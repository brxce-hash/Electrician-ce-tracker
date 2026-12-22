# TradeTrack

TradeTrack is an early prototype for tracking electrical employee credentials and CE renewal dates. It preserves the original California/Texas individual CE calculator and adds a browser-only demo employee roster.

## Files
- `index.html` — dashboard and preserved calculator interface
- `app.js` — original calculator logic plus local demo roster
- `style.css` — responsive interface styling
- `california.html`, `texas.html` — existing state information pages

## Important prototype limitations
- Employee demo records are stored in the current browser's localStorage only.
- There are no user accounts, authentication, server database, company separation, or secure document uploads.
- Do not enter real employee or sensitive information.
- Credential status is calculated from the entered expiration date; the app does not verify credentials or determine legal compliance.
- Verify state requirements with the relevant agency before relying on the calculator.

## Deploy
Upload/commit the project files to the connected GitHub repository. If Cloudflare Pages is connected to the repository, it should deploy the updated static files using the existing project configuration.
