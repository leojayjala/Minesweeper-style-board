# Minesweeper-style Board (React Native)

This is a simple Minesweeper-style board generator:
- Dynamic grid size (NxN)
- Random bomb placement
- Adjacent bomb numbers
- Controls to regenerate with new size/bomb count
- Tap to reveal a cell (0 flood-reveals); long-press to flag

## Run (Expo)
1. Use Node.js `>=20.19` (required by Expo SDK 54)
2. Install dependencies: `npm install`
3. Start: `npm run start`

If PowerShell blocks `npm`/`npx` scripts (ExecutionPolicy), use the `.cmd` shims:
- `npm.cmd install`
- `npm.cmd run start`

If you upgraded from an older Expo SDK and hit weird install/runtime issues, do a clean reinstall:
- Delete `node_modules` and `package-lock.json`, then run `npm install` again.

Notes:
- `npm run start` uses `--offline` to avoid network checks in restricted networks, and `--max-workers 1` to avoid Windows spawn permission issues.
- If your network allows it, you can run the normal online mode: `npm run start:online`
