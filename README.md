# Memoroku - Web Page Archiver

A Firefox WebExtension with a local server component that automatically captures and archives web pages to a local SQLite database as you browse.

## 🏗️ Architecture

This is a monorepo containing two main components:

- **`extension/`** - Firefox WebExtension (Manifest V3)
- **`server/`** - Local Bun.js server with SQLite database

## 🚀 Quick Start

### 1. Start the Server

```bash
cd server
bun install
bun run dev
```

The server will start on `http://localhost:3000`

### 2. Load the Extension

1. Open Firefox
2. Go to `about:debugging`
3. Click "This Firefox"
4. Click "Load Temporary Add-on"
5. Select any file in the `extension/` folder (e.g., `manifest.json`)

### 3. Start Browsing

The extension will automatically archive pages as you browse. You can also manually archive pages using the extension popup (click the extension icon).

## 📁 Project Structure

```
memoroku/
├── extension/           # Firefox WebExtension
│   ├── manifest.json   # Extension manifest (MV3)
│   ├── background.js   # Background service worker
│   ├── content.js      # Content script for page extraction
│   ├── popup.html      # Extension popup UI
│   └── popup.js        # Popup functionality
├── server/             # Bun.js server
│   ├── package.json    # Server dependencies
│   ├── index.js        # Main server file
│   ├── database.js     # SQLite database operations
│   └── memoroku.db     # SQLite database (auto-created)
└── README.md           # This file
```

## 🎯 Features

### Current Features

- **Automatic Archiving**: Captures pages on `document_idle`
- **Manual Archiving**: Archive button in extension popup
- **Rich Metadata**: Captures URL, title, HTML, timestamp, referrer, viewport, performance metrics
- **SEO Data**: Extracts meta tags, Open Graph data, canonical URLs
- **Document Stats**: Character count, word count, image/link counts
- **Local Storage**: All data stored in local SQLite database
- **CORS Support**: Server handles cross-origin requests from extension

### Extension Components

- **Content Script**: Extracts page data when document is ready
- **Background Script**: Handles communication between content script and server
- **Popup Interface**: Manual archive button and status display
- **Smart Filtering**: Skips irrelevant URLs (chrome://, about:, static assets)

### Server API

- `GET /api/health` - Health check endpoint
- `POST /api/archive` - Archive page data
- `GET /api/pages` - List archived pages (with pagination/search)
- `GET /api/pages/:id` - Get specific archived page
- `GET /api/stats` - Database statistics

## 🗄️ Database Schema

The SQLite database stores comprehensive page data:

### `archived_pages` table
- Basic info: `url`, `title`, `html`, `timestamp`, `referrer`
- Metadata: `meta_description`, `og_title`, `canonical_url`, etc.
- Performance: `load_time`, `dom_content_loaded`, `first_paint`
- Statistics: `character_count`, `word_count`, `image_count`, etc.
- Browser context: `user_agent`, `viewport_width`, `tab_id`

### `archived_page_tags` table (future use)
- For tagging and categorizing archived pages

## 🔧 Configuration

### Server Configuration

The server runs on port 3000 by default. You can change this by setting the `PORT` environment variable:

```bash
PORT=8080 bun run dev
```

### Extension Configuration

The extension is configured to:
- Archive all pages automatically on `document_idle`
- Send data to `http://localhost:3000` (configurable in source)
- Skip system pages and static assets

## 📊 Usage Examples

### View Server Status
Visit `http://localhost:3000` to see server info and database statistics.

### Query Archived Pages
```bash
# Get recent pages
curl "http://localhost:3000/api/pages?limit=10"

# Search pages
curl "http://localhost:3000/api/pages?search=github"

# Filter by domain
curl "http://localhost:3000/api/pages?domain=stackoverflow.com"
```

### View Database Stats
```bash
curl "http://localhost:3000/api/stats"
```

## 🛠️ Development

### Server Development
```bash
cd server
bun run dev  # Starts with auto-reload
```

### Extension Development
1. Make changes to extension files
2. Go to `about:debugging` in Firefox
3. Click "Reload" next to your extension

### Database Management
The SQLite database is created automatically. You can inspect it using any SQLite browser or CLI:

```bash
cd server
sqlite3 memoroku.db
.tables
SELECT COUNT(*) FROM archived_pages;
```

## 🎨 Future Features

- [ ] Settings panel for configuration
- [ ] Export functionality (JSON, CSV)
- [ ] Search interface for archived pages
- [ ] Tags and categories
- [ ] Content extraction and indexing
- [ ] Bookmark integration
- [ ] Archive compression
- [ ] Scheduled archiving rules

## 🔒 Privacy

- All data is stored locally on your machine
- No data is sent to external servers
- The extension only communicates with your local server
- HTML content is stored as-is without modification

## 🐛 Troubleshooting

### Extension Issues
1. Check browser console for errors (`Ctrl+Shift+K`)
2. Ensure server is running on `localhost:3000`
3. Reload the extension from `about:debugging`

### Server Issues
1. Check if port 3000 is available
2. Look at server logs for error messages
3. Ensure Bun.js is installed correctly

### Database Issues
1. Check if `memoroku.db` is created in the server folder
2. Verify database permissions
3. Look for SQLite constraint errors in logs

## 📄 License

MIT License - Feel free to modify and distribute.
