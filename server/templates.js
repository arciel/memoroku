/**
 * HTML Templates for Memoroku Server
 * Following the same UI conventions as the WebExtension settings
 */

/**
 * Generate the home page HTML
 */
export function generateHomePage(stats) {
  return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Memoroku Server</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            line-height: 1.6;
            background: #f8f9fa;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #007bff;
        }
        
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #333;
            margin-bottom: 8px;
        }
        
        .subtitle {
            color: #666;
            font-size: 14px;
        }
        
        .section {
            background: white;
            border-radius: 8px;
            padding: 24px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .section-title {
            font-size: 18px;
            font-weight: 600;
            color: #333;
            margin-bottom: 16px;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .stat-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 0;
            border-bottom: 1px solid #f1f3f4;
        }
        
        .stat-item:last-child {
            border-bottom: none;
        }
        
        .stat-label {
            font-weight: 500;
            color: #333;
        }
        
        .stat-value {
            color: #007bff;
            font-weight: 600;
        }
        
        .endpoint-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 16px;
            margin: 8px 0;
            background: #f8f9fa;
            border: 2px solid #e9ecef;
            border-radius: 6px;
            transition: all 0.2s ease;
        }
        
        .endpoint-item:hover {
            border-color: #007bff;
            background: #e7f3ff;
        }
        
        .endpoint-method {
            background: #007bff;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 600;
            font-family: monospace;
            min-width: 45px;
            text-align: center;
        }
        
        .endpoint-method.post {
            background: #28a745;
        }
        
        .endpoint-path {
            font-family: monospace;
            flex: 1;
            margin: 0 12px;
            color: #333;
        }
        
        .endpoint-description {
            color: #666;
            font-size: 13px;
        }
        
        .status-indicator {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 6px 12px;
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
            border-radius: 20px;
            font-size: 13px;
            font-weight: 500;
        }
        
        .server-info {
            text-align: center;
            color: #666;
            font-style: italic;
            margin-top: 20px;
        }
        
        code {
            background: #e9ecef;
            padding: 2px 4px;
            border-radius: 3px;
            font-size: 13px;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="logo">📁 Memoroku Server</div>
        <div class="subtitle">Local archive server for the Memoroku WebExtension</div>
    </div>
    
    <div class="section">
        <div class="section-title">
            📊 Server Status
        </div>
        
        <div class="stat-item">
            <span class="stat-label">Status</span>
            <span class="status-indicator">✅ Online</span>
        </div>
        
        <div class="stat-item">
            <span class="stat-label">Total Archived Pages</span>
            <span class="stat-value">${stats.totalPages}</span>
        </div>
        
        <div class="stat-item">
            <span class="stat-label">Server Time</span>
            <span class="stat-value">${new Date().toISOString()}</span>
        </div>
        
        <div class="stat-item">
            <span class="stat-label">Port</span>
            <span class="stat-value">${process.env.PORT || 3000}</span>
        </div>
    </div>
    
    <div class="section">
        <div class="section-title">
            🔗 API Endpoints
        </div>
        
        <div class="endpoint-item">
            <span class="endpoint-method">GET</span>
            <code class="endpoint-path">/api/health</code>
            <span class="endpoint-description">Health check</span>
        </div>
        
        <div class="endpoint-item">
            <span class="endpoint-method post">POST</span>
            <code class="endpoint-path">/api/archive</code>
            <span class="endpoint-description">Archive a page</span>
        </div>
        
        <div class="endpoint-item">
            <span class="endpoint-method">GET</span>
            <code class="endpoint-path">/api/pages</code>
            <span class="endpoint-description">List archived pages</span>
        </div>
        
        <div class="endpoint-item">
            <span class="endpoint-method">GET</span>
            <code class="endpoint-path">/api/pages/:id</code>
            <span class="endpoint-description">Get specific page</span>
        </div>
        
        <div class="endpoint-item">
            <span class="endpoint-method">GET</span>
            <code class="endpoint-path">/api/stats</code>
            <span class="endpoint-description">Database statistics</span>
        </div>
    </div>
    
    <div class="server-info">
        This server is running on localhost:${process.env.PORT || 3000}
    </div>
</body>
</html>`;
}

/**
 * Generate error page HTML
 */
export function generateErrorPage(error, statusCode = 404) {
  return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Memoroku Server - Error ${statusCode}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            line-height: 1.6;
            background: #f8f9fa;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #dc3545;
        }
        
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #333;
            margin-bottom: 8px;
        }
        
        .subtitle {
            color: #666;
            font-size: 14px;
        }
        
        .section {
            background: white;
            border-radius: 8px;
            padding: 24px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .error-message {
            background: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
            padding: 16px;
            border-radius: 6px;
            text-align: center;
        }
        
        .back-link {
            text-align: center;
            margin-top: 20px;
        }
        
        .btn {
            display: inline-block;
            padding: 10px 20px;
            background: #007bff;
            color: white;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 500;
            transition: background 0.2s ease;
        }
        
        .btn:hover {
            background: #0056b3;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="logo">❌ Error ${statusCode}</div>
        <div class="subtitle">Memoroku Server</div>
    </div>
    
    <div class="section">
        <div class="error-message">
            ${error}
        </div>
        
        <div class="back-link">
            <a href="/" class="btn">← Back to Home</a>
        </div>
    </div>
</body>
</html>`;
}
