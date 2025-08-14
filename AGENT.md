# AGENT.md - Development Guide for Memoroku

## Build/Test Commands
- **Server Start**: `cd server && bun run dev` (with auto-reload)
- **Server Production**: `cd server && bun run start`  
- **Extension Reload**: Firefox `about:debugging` → Click "Reload" next to Memoroku
- **Manual Testing**: Follow procedures in `TESTING.md` - no automated tests currently
- **Database Init**: `cd server && bun run init-db`

## Architecture
- **Monorepo**: `extension/` (Firefox WebExtension MV3) + `server/` (Bun.js + SQLite)
- **API**: Server runs on `localhost:3000` with `/api/archive`, `/api/pages`, `/api/health`, `/api/stats`
- **Database**: SQLite (`memoroku.db`) with `archived_pages` table containing URL, HTML, metadata, performance metrics
- **Extension Components**: `background.js` (service worker), `content.js` (page extraction), `popup.js` (UI), `settings*.js` (configuration)

## Code Style & Patterns
- **ES6 Modules**: Use `import/export`, scripts in HTML need `type="module"`
- **Naming**: camelCase functions/vars, UPPER_SNAKE_CASE constants, kebab-case files
- **Error Handling**: try-catch with async/await, graceful degradation, user-friendly messages
- **Documentation**: JSDoc comments, file headers explaining purpose
- **Extension Patterns**: Message passing between components, Chrome storage sync API
- **Settings**: Dual versions - `settings-module.js` (ES6) for popup/settings page, `settings.js` (regular) for content script
- **No Linting**: No ESLint/Prettier setup - maintain existing formatting patterns
