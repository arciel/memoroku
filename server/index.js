/**
 * Memoroku Server - Local archive server for the Memoroku WebExtension
 * Built with Bun.js, Hono, and SQLite
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { 
  insertArchivedPage, 
  getArchivedPages, 
  getArchivedPageById, 
  getDatabaseStats 
} from './database.js';
import { generateHomePage, generateErrorPage } from './templates.js';

const PORT = process.env.PORT || 3000;

const app = new Hono();

// Middleware
app.use('*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  maxAge: 86400,
}));

app.use('*', logger());

// Health check endpoint
app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Archive page endpoint
app.post('/api/archive', async (c) => {
  try {
    const pageData = await c.req.json();
    
    // Validate required fields
    if (!pageData.url || !pageData.html) {
      return c.json(
        { error: 'Missing required fields: url and html' },
        400
      );
    }
    
    const result = insertArchivedPage(pageData);
    
    if (result.duplicate) {
      return c.json({
        success: true, 
        message: 'Page already archived',
        duplicate: true,
        pageId: null
      });
    }
    
    return c.json({
      success: true, 
      message: 'Page archived successfully',
      pageId: result.id,
      changes: result.changes
    });
  } catch (error) {
    console.error('Archive error:', error);
    return c.json(
      { error: 'Failed to archive page', message: error.message },
      500
    );
  }
});

// Get archived pages endpoint
app.get('/api/pages', (c) => {
  try {
    const options = {
      limit: parseInt(c.req.query('limit')) || 50,
      offset: parseInt(c.req.query('offset')) || 0,
      search: c.req.query('search'),
      domain: c.req.query('domain'),
      fromDate: c.req.query('fromDate'),
      toDate: c.req.query('toDate')
    };
    
    const pages = getArchivedPages(options);
    return c.json({
      pages,
      count: pages.length,
      limit: options.limit,
      offset: options.offset
    });
  } catch (error) {
    console.error('Pages list error:', error);
    return c.json(
      { error: 'Failed to retrieve pages', message: error.message },
      500
    );
  }
});

// Get single page endpoint
app.get('/api/pages/:id', (c) => {
  try {
    const pageId = c.req.param('id');
    
    if (!pageId || isNaN(pageId)) {
      return c.json({ error: 'Invalid page ID' }, 400);
    }
    
    const page = getArchivedPageById(parseInt(pageId));
    
    if (!page) {
      return c.json({ error: 'Page not found' }, 404);
    }
    
    return c.json(page);
  } catch (error) {
    console.error('Get page error:', error);
    return c.json(
      { error: 'Failed to retrieve page', message: error.message },
      500
    );
  }
});

// Database statistics endpoint
app.get('/api/stats', (c) => {
  try {
    const stats = getDatabaseStats();
    return c.json(stats);
  } catch (error) {
    console.error('Stats error:', error);
    return c.json(
      { error: 'Failed to retrieve statistics', message: error.message },
      500
    );
  }
});

// Serve home page
app.get('/', (c) => {
  try {
    const stats = getDatabaseStats();
    const html = generateHomePage(stats);
    
    return c.html(html);
  } catch (error) {
    console.error('Home page error:', error);
    const errorHtml = generateErrorPage('Failed to load server information', 500);
    return c.html(errorHtml, 500);
  }
});

// 404 handler for unknown routes
app.notFound((c) => {
  const errorHtml = generateErrorPage('Page not found', 404);
  return c.html(errorHtml, 404);
});

// Global error handler
app.onError((err, c) => {
  console.error('Unhandled error:', err);
  const errorHtml = generateErrorPage('Internal server error', 500);
  return c.html(errorHtml, 500);
});

/**
 * Start the server
 */
const server = Bun.serve({
  port: PORT,
  fetch: app.fetch,
});

console.log(`🚀 Memoroku server started on port ${PORT}`);
console.log(`📖 Server info: http://localhost:${PORT}`);
console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
console.log(`📊 Statistics: http://localhost:${PORT}/api/stats`);

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n📤 Shutting down server...');
  server.stop();
  process.exit(0);
});
