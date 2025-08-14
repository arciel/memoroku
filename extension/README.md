# Memoroku Extension

Firefox WebExtension component of the Memoroku web archiver.

## 🎯 Features

- **Automatic Page Archiving**: Captures pages when fully loaded (`document_idle`)
- **Manual Archiving**: Archive button in popup for on-demand captures
- **Rich Data Extraction**: HTML content, metadata, performance metrics, document statistics
- **Smart Filtering**: Automatically skips system pages, extensions, and static assets
- **Local Communication**: Sends data to local server running on localhost:3000

## 📁 File Structure

```
extension/
├── manifest.json    # Extension manifest (Manifest V3)
├── background.js    # Background service worker
├── content.js       # Content script for page data extraction  
├── popup.html       # Popup interface HTML
└── popup.js         # Popup functionality
```

## 🔧 Installation

### Development Installation

1. Open Firefox
2. Navigate to `about:debugging`
3. Click "This Firefox" 
4. Click "Load Temporary Add-on..."
5. Select the `manifest.json` file from this directory

### Production Installation (future)

The extension will be available on Firefox Add-ons when published.

## 📊 Data Collection

The extension captures comprehensive page information:

### Basic Page Data
- URL and page title
- Complete HTML content (`document.documentElement.outerHTML`)
- Timestamp (ISO format and Unix timestamp)
- Referrer URL
- User agent string

### Viewport Information
- Window width and height
- Browser viewport dimensions

### SEO Metadata
- Meta description, keywords, author
- Open Graph tags (og:title, og:description, og:image)
- Canonical URL
- Twitter Card data

### Performance Metrics
- Page load time
- DOM content loaded time
- First paint time (when available)

### Document Statistics
- Character count (HTML length)
- Estimated word count
- Number of images, links, scripts
- Number of stylesheets

## 🎛️ Configuration

### Server URL
The extension communicates with a local server. The URL is configured in:
- `background.js`: `SERVER_URL = 'http://localhost:3000'`
- `popup.js`: `SERVER_URL = 'http://localhost:3000'`

### Skip Rules
Pages matching these patterns are automatically skipped:
- Chrome/browser internal pages (`chrome://`, `about://`)
- Extension pages (`moz-extension://`)
- Data URLs (`data:`, `blob:`, `javascript:`)
- Static assets (images, CSS, JS files, fonts)
- Favicon requests

## 🚦 Extension Workflow

### Automatic Archiving
1. Content script loads on every page
2. Waits for `document_idle` or `DOMContentLoaded`
3. Extracts comprehensive page data
4. Sends to background script
5. Background script posts to local server API

### Manual Archiving
1. User clicks extension icon
2. Popup opens with archive button
3. User clicks "Archive Current Page"
4. Popup sends message to background script
5. Background script requests data from content script
6. Data is sent to server API

### Status Feedback
- Popup shows server status (online/offline)
- Success/error messages displayed to user
- Console logging for debugging

## 🔒 Permissions

The extension requests these permissions:

- `storage` - For local extension settings (future use)
- `activeTab` - To access current tab information
- `tabs` - To query tab details for archiving
- `http://localhost/*` - To communicate with local server

## 🐛 Debugging

### Console Logging
- Background script: Check extension background page console
- Content script: Check page console (`F12` → Console)
- Popup script: Right-click popup → "Inspect Element"

### Common Issues

1. **Server Connection Failed**
   - Ensure local server is running on port 3000
   - Check CORS configuration
   - Verify localhost permissions

2. **Pages Not Auto-Archiving**
   - Check if URL matches skip patterns
   - Look for content script errors in console
   - Verify extension has proper permissions

3. **Manual Archive Button Not Working**
   - Ensure active tab has content script loaded
   - Check for popup script errors
   - Verify communication between popup and background

### Debug Commands

```javascript
// In background script console
chrome.runtime.sendMessage({type: 'test'});

// In content script console  
extractPageData(); // Test data extraction

// Check extension storage
chrome.storage.local.get(null, console.log);
```

## 🎨 UI Customization

The popup interface is styled with embedded CSS:
- Material Design-inspired button styles
- Status indicators with color coding
- Responsive layout for various popup sizes
- Dark/light theme ready (currently light theme)

## 🔄 Future Enhancements

- [ ] Settings page for configuration
- [ ] Archive scheduling options
- [ ] Content filtering rules
- [ ] Export/import settings
- [ ] Archive statistics in popup
- [ ] Keyboard shortcuts
- [ ] Context menu integration
- [ ] Bulk archive operations

## 📝 Development Notes

### Manifest V3 Considerations
- Uses background scripts instead of background pages
- Content scripts run in isolated contexts
- Message passing required for cross-script communication
- Host permissions explicitly declared

### Firefox Compatibility
- Designed for Firefox's WebExtensions API
- Uses `chrome.*` namespace (aliased to `browser.*` in Firefox)
- Tested with Firefox Developer Edition

### Performance Optimizations
- Content script only extracts data when needed
- Large HTML content streamed to server
- Minimal background script footprint
- Efficient message passing patterns
