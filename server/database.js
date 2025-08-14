/**
 * Database module for Memoroku server
 * Handles SQLite database operations using Bun's built-in SQLite
 */

import { Database } from "bun:sqlite";
import path from "path";

const DB_PATH = path.join(import.meta.dir, "memoroku.db");

// Initialize database connection
const db = new Database(DB_PATH, { create: true });

/**
 * Initialize database schema
 */
export function initializeDatabase() {
  console.log("Initializing database...");
  
  // Enable WAL mode for better concurrent performance
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA synchronous = NORMAL;");
  db.exec("PRAGMA cache_size = 1000;");
  
  // Create archived_pages table
  db.exec(`
    CREATE TABLE IF NOT EXISTS archived_pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL,
      title TEXT,
      html TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      timestamp_unix INTEGER NOT NULL,
      referrer TEXT,
      user_agent TEXT,
      viewport_width INTEGER,
      viewport_height INTEGER,
      
      -- Metadata fields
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
      
      -- Additional fields
      tab_id INTEGER,
      tab_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      
      -- Indexes
      UNIQUE(url, timestamp_unix)
    );
  `);
  
  // Create indexes for better query performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_archived_pages_url ON archived_pages(url);
    CREATE INDEX IF NOT EXISTS idx_archived_pages_timestamp ON archived_pages(timestamp_unix);
    CREATE INDEX IF NOT EXISTS idx_archived_pages_domain ON archived_pages(substr(url, 1, instr(url || '/', '/') + instr(substr(url, instr(url, '://') + 3), '/') + length(substr(url, 1, instr(url, '://') + 2)) - 1));
    CREATE INDEX IF NOT EXISTS idx_archived_pages_title ON archived_pages(title);
  `);
  
  // Create archived_page_tags table for future tagging functionality
  db.exec(`
    CREATE TABLE IF NOT EXISTS archived_page_tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      page_id INTEGER NOT NULL,
      tag TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (page_id) REFERENCES archived_pages (id) ON DELETE CASCADE,
      UNIQUE(page_id, tag)
    );
  `);
  
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_archived_page_tags_page_id ON archived_page_tags(page_id);
    CREATE INDEX IF NOT EXISTS idx_archived_page_tags_tag ON archived_page_tags(tag);
  `);
  
  console.log("Database initialized successfully");
  console.log(`Database location: ${DB_PATH}`);
}

/**
 * Insert archived page data
 */
export function insertArchivedPage(pageData) {
  const stmt = db.prepare(`
    INSERT INTO archived_pages (
      url, title, html, timestamp, timestamp_unix, referrer, user_agent,
      viewport_width, viewport_height, meta_description, meta_keywords,
      meta_author, og_title, og_description, og_image, canonical_url,
      load_time, dom_content_loaded, first_paint, character_count,
      word_count, image_count, link_count, script_count, stylesheet_count,
      tab_id, tab_url
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )
  `);
  
  try {
    const result = stmt.run(
      pageData.url,
      pageData.title,
      pageData.html,
      pageData.timestamp,
      pageData.timestampUnix,
      pageData.referrer,
      pageData.userAgent,
      pageData.viewport?.width,
      pageData.viewport?.height,
      pageData.metadata?.description,
      pageData.metadata?.keywords,
      pageData.metadata?.author,
      pageData.metadata?.ogTitle,
      pageData.metadata?.ogDescription,
      pageData.metadata?.ogImage,
      pageData.metadata?.canonicalUrl,
      pageData.performance?.loadTime,
      pageData.performance?.domContentLoaded,
      pageData.performance?.firstPaint,
      pageData.documentStats?.characterCount,
      pageData.documentStats?.wordCount,
      pageData.documentStats?.imageCount,
      pageData.documentStats?.linkCount,
      pageData.documentStats?.scriptCount,
      pageData.documentStats?.stylesheetCount,
      pageData.tabId,
      pageData.tabUrl
    );
    
    return {
      id: result.lastInsertRowid,
      changes: result.changes
    };
    
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      console.warn('Page already archived:', pageData.url, pageData.timestamp);
      return { id: null, changes: 0, duplicate: true };
    }
    throw error;
  }
}

/**
 * Get archived pages with pagination
 */
export function getArchivedPages(options = {}) {
  const {
    limit = 50,
    offset = 0,
    search = null,
    domain = null,
    fromDate = null,
    toDate = null
  } = options;
  
  let whereClause = "WHERE 1=1";
  const params = [];
  
  if (search) {
    whereClause += " AND (title LIKE ? OR url LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }
  
  if (domain) {
    whereClause += " AND url LIKE ?";
    params.push(`%${domain}%`);
  }
  
  if (fromDate) {
    whereClause += " AND timestamp_unix >= ?";
    params.push(Math.floor(new Date(fromDate).getTime() / 1000));
  }
  
  if (toDate) {
    whereClause += " AND timestamp_unix <= ?";
    params.push(Math.floor(new Date(toDate).getTime() / 1000));
  }
  
  const stmt = db.prepare(`
    SELECT 
      id, url, title, timestamp, referrer, character_count, word_count,
      image_count, link_count, meta_description, created_at
    FROM archived_pages 
    ${whereClause}
    ORDER BY timestamp_unix DESC
    LIMIT ? OFFSET ?
  `);
  
  return stmt.all(...params, limit, offset);
}

/**
 * Get single archived page by ID
 */
export function getArchivedPageById(id) {
  const stmt = db.prepare("SELECT * FROM archived_pages WHERE id = ?");
  return stmt.get(id);
}

/**
 * Extract domain from URL for database operations
 */
function extractDomainFromUrl(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.toLowerCase();
  } catch (error) {
    return url; // Return original if parsing fails
  }
}

/**
 * Get database statistics
 */
export function getDatabaseStats() {
  const totalPages = db.prepare("SELECT COUNT(*) as count FROM archived_pages").get();
  const oldestPage = db.prepare("SELECT MIN(timestamp_unix) as oldest FROM archived_pages").get();
  const newestPage = db.prepare("SELECT MAX(timestamp_unix) as newest FROM archived_pages").get();
  
  // Get all URLs and extract domains in JavaScript for better performance
  const allUrls = db.prepare("SELECT url FROM archived_pages").all();
  const domainCounts = {};
  
  for (const row of allUrls) {
    const domain = extractDomainFromUrl(row.url);
    domainCounts[domain] = (domainCounts[domain] || 0) + 1;
  }
  
  // Convert to array and sort by count
  const topDomains = Object.entries(domainCounts)
    .map(([domain, count]) => ({ domain, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  
  return {
    totalPages: totalPages.count,
    oldestTimestamp: oldestPage.oldest,
    newestTimestamp: newestPage.newest,
    topDomains
  };
}

/**
 * Close database connection
 */
export function closeDatabase() {
  db.close();
}

// Initialize database on module load
initializeDatabase();

export { db };
