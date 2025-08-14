# Memoroku Server

Local Bun.js server component for the Memoroku web archiver. Provides REST API endpoints for storing and retrieving archived web pages in SQLite database.

## 🚀 Quick Start

```bash
# Install dependencies
bun install

# Start development server with auto-reload
bun run dev

# Start production server
bun run start

# Initialize database (optional - done automatically)
bun run init-db
```

Server starts on `http://localhost:3000` by default.

## 📁 File Structure

```
server/
├── package.json     # Dependencies and scripts
├── index.js         # Main server application
├── database.js      # SQLite database operations
└── memoroku.db      # SQLite database file (auto-created)
```

## 🗄️ Database Schema

### `archived_pages` Table

Primary table for storing archived web page data:

```sql
CREATE TABLE archived_pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  
  -- Basic page info
  url TEXT NOT NULL,
  title TEXT,
  html TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  timestamp_unix INTEGER NOT NULL,
  referrer TEXT,
  user_agent TEXT,
  
  -- Viewport info
  viewport_width INTEGER,
  viewport_height INTEGER,
  
  -- SEO Metadata
  meta_description TEXT,
  meta_keywords TEXT,
  meta_author TEXT,
  og_title TEXT,
  og_description TEXT,
  og_image TEXT,
  canonical_url TEXT,
  
  -- Performance metrics
  load_time INTEGER,
  dom_content_loaded INTEGER,
  first_paint INTEGER,
  
  -- Document statistics
  character_count INTEGER,
  word_count INTEGER,
  image_count INTEGER,
  link_count INTEGER,
  script_count INTEGER,
  stylesheet_count INTEGER,
  
  -- Browser context
  tab_id INTEGER,
  tab_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  -- Constraints
  UNIQUE(url, timestamp_unix)
);
```

### Indexes

Optimized indexes for common query patterns:

- `idx_archived_pages_url` - URL lookups
- `idx_archived_pages_timestamp` - Time-based queries
- `idx_archived_pages_domain` - Domain filtering
- `idx_archived_pages_title` - Title searches

### `archived_page_tags` Table (Future)

For tagging and categorization:

```sql
CREATE TABLE archived_page_tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  page_id INTEGER NOT NULL,
  tag TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (page_id) REFERENCES archived_pages (id) ON DELETE CASCADE,
  UNIQUE(page_id, tag)
);
```

## 🔗 API Endpoints

### Health Check
```
GET /api/health
```

Returns server status and basic info.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00Z",
  "version": "1.0.0"
}
```

### Archive Page
```
POST /api/archive
Content-Type: application/json
```

Archives a web page with comprehensive metadata.

**Request Body:**
```json
{
  "url": "https://example.com/page",
  "title": "Example Page",
  "html": "<!DOCTYPE html>...",
  "timestamp": "2024-01-15T10:30:00Z",
  "timestampUnix": 1705312200,
  "referrer": "https://google.com",
  "userAgent": "Mozilla/5.0...",
  "viewport": {
    "width": 1920,
    "height": 1080
  },
  "metadata": {
    "description": "Page description",
    "keywords": "keyword1,keyword2",
    "author": "Author Name",
    "ogTitle": "Open Graph Title",
    "ogDescription": "OG Description",
    "ogImage": "https://example.com/image.jpg",
    "canonicalUrl": "https://example.com/canonical"
  },
  "performance": {
    "loadTime": 1250,
    "domContentLoaded": 890,
    "firstPaint": 450
  },
  "documentStats": {
    "characterCount": 25000,
    "wordCount": 4500,
    "imageCount": 12,
    "linkCount": 35,
    "scriptCount": 8,
    "stylesheetCount": 3
  },
  "tabId": 123,
  "tabUrl": "https://example.com/page"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Page archived successfully",
  "pageId": 42,
  "changes": 1
}
```

### List Archived Pages
```
GET /api/pages?limit=50&offset=0&search=query&domain=example.com
```

Retrieves archived pages with pagination and filtering.

**Query Parameters:**
- `limit` (default: 50) - Number of results to return
- `offset` (default: 0) - Number of results to skip
- `search` - Search in title and URL
- `domain` - Filter by domain
- `fromDate` - Filter from date (ISO string)
- `toDate` - Filter to date (ISO string)

**Response:**
```json
{
  "pages": [
    {
      "id": 42,
      "url": "https://example.com/page",
      "title": "Example Page",
      "timestamp": "2024-01-15T10:30:00Z",
      "referrer": "https://google.com",
      "character_count": 25000,
      "word_count": 4500,
      "image_count": 12,
      "link_count": 35,
      "meta_description": "Page description",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "count": 1,
  "limit": 50,
  "offset": 0
}
```

### Get Single Page
```
GET /api/pages/:id
```

Retrieves complete data for a specific archived page.

**Response:**
```json
{
  "id": 42,
  "url": "https://example.com/page",
  "title": "Example Page",
  "html": "<!DOCTYPE html>...",
  "timestamp": "2024-01-15T10:30:00Z",
  // ... all fields from database
}
```

### Database Statistics
```
GET /api/stats
```

Returns database statistics and insights.

**Response:**
```json
{
  "totalPages": 1250,
  "oldestTimestamp": 1704067200,
  "newestTimestamp": 1705312200,
  "topDomains": [
    {
      "domain": "https://stackoverflow.com",
      "count": 45
    },
    {
      "domain": "https://github.com", 
      "count": 32
    }
  ]
}
```

## ⚙️ Configuration

### Environment Variables

- `PORT` - Server port (default: 3000)

Example:
```bash
PORT=8080 bun run start
```

### Database Configuration

SQLite database is optimized with:
- WAL mode for better concurrent performance
- Normal synchronous mode for speed
- 1000-page cache size
- Automatic vacuum and optimization

### CORS Configuration

Server allows all origins for local development:
- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type, Authorization`

## 🔧 Database Operations

### Direct Database Access

```bash
# Open SQLite CLI
sqlite3 memoroku.db

# Common queries
.tables
.schema archived_pages
SELECT COUNT(*) FROM archived_pages;
SELECT url, title FROM archived_pages ORDER BY timestamp_unix DESC LIMIT 10;
```

### Database Functions

Key functions in `database.js`:

- `initializeDatabase()` - Creates tables and indexes
- `insertArchivedPage(pageData)` - Inserts new archived page
- `getArchivedPages(options)` - Queries pages with filters
- `getArchivedPageById(id)` - Gets single page by ID
- `getDatabaseStats()` - Returns database statistics

## 📊 Performance

### Database Optimizations
- Indexed columns for fast queries
- WAL mode for concurrent reads
- Prepared statements for efficiency
- Unique constraints to prevent duplicates

### Memory Management
- Bun.js efficient runtime
- Minimal memory footprint
- Streaming for large requests
- Automatic garbage collection

### Concurrent Handling
- Non-blocking I/O operations
- Efficient request routing
- Connection pooling (SQLite)
- Error handling and recovery

## 🐛 Debugging

### Server Logs
All requests and errors are logged to console with timestamps:
```
2024-01-15T10:30:00Z POST /api/archive
Archive request failed: UNIQUE constraint failed
```

### Database Debugging
```javascript
// Enable SQLite debugging
import { Database } from "bun:sqlite";
const db = new Database("memoroku.db", { create: true, verbose: console.log });
```

### Common Issues

1. **Database Locked**
   - Check for other SQLite connections
   - Ensure proper database closing
   - Use WAL mode (enabled by default)

2. **CORS Errors**
   - Verify CORS headers in responses
   - Check preflight request handling
   - Ensure extension has localhost permissions

3. **Memory Issues**
   - Monitor large HTML content storage
   - Consider compression for large pages
   - Check for memory leaks in long-running processes

## 🔒 Security

### Local Only
- Server only accepts connections from localhost
- No external network exposure by default
- Data remains on local machine

### Input Validation
- Required field validation for API endpoints
- SQLite injection protection via prepared statements
- Error handling prevents information disclosure

### Data Privacy
- No telemetry or external data transmission
- Complete user control over data
- Easy data export and deletion

## 🎨 Future Features

- [ ] Database compression and optimization
- [ ] Full-text search integration
- [ ] Export functionality (JSON, CSV, HTML)
- [ ] Backup and restore operations
- [ ] Database migration tools
- [ ] Performance analytics
- [ ] Content deduplication
- [ ] Archive scheduling
- [ ] RESTful API expansion
- [ ] GraphQL endpoint option

## 🔧 Development

### Running Tests
```bash
bun test  # When test suite is added
```

### Database Migrations
```bash
# Future: Database schema updates
bun run migrate
```

### Performance Profiling
```bash
# Profile memory usage
bun --inspect index.js

# SQLite query profiling
PRAGMA compile_options;
EXPLAIN QUERY PLAN SELECT * FROM archived_pages WHERE url LIKE '%example%';
```
