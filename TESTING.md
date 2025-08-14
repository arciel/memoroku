# Testing Memoroku Settings

## 🧪 Testing the New Settings System

### Quick Test Steps

1. **Start the server:**
   ```bash
   cd server
   bun run dev
   ```

2. **Reload the extension in Firefox:**
   - Go to `about:debugging`
   - Click "Reload" next to Memoroku extension

3. **Test Default Behavior (All mode):**
   - Visit any website
   - Check server logs - should see archive requests

### Testing Different Modes

#### 1. Testing Allowlist Mode

1. **Access Settings:**
   - Click extension icon → "Settings" button
   - OR right-click extension icon → "Options"

2. **Configure Allowlist:**
   - Select "Allowlist Only" mode
   - Add domains like: `github.com`, `*.stackoverflow.com`
   - Click "Save Settings"

3. **Test:**
   - Visit `github.com` → should be archived
   - Visit `google.com` → should NOT be archived
   - Check server logs to confirm

#### 2. Testing Blocklist Mode

1. **Configure Blocklist:**
   - Select "Block Specified Domains"
   - Add domains like: `facebook.com`, `*.ads.com`
   - Click "Save Settings"

2. **Test:**
   - Visit `github.com` → should be archived
   - Visit `facebook.com` → should NOT be archived

#### 3. Testing Manual Archive

1. **Set to any mode**
2. **Visit a page** (according to your mode settings)
3. **Click extension icon** → "Archive Current Page"
4. **Should work** regardless of auto-archive settings

### Settings Features to Test

#### Domain Pattern Matching
- `example.com` - exact domain match
- `*.example.com` - all subdomains
- `subdomain.example.com` - specific subdomain

#### Advanced Settings
- **Auto-archive toggle** - disable to only archive manually
- **Archive delay** - change timing (100-10000ms)

#### UI Features
- **Settings persistence** - reload extension, settings should persist
- **Domain management** - add/remove domains from lists
- **Status display** - popup shows current mode and domain counts

### Expected Behaviors

#### All Mode (Default)
- ✅ Archives all pages (except built-in exclusions)
- ✅ Popup shows "Archive All Pages"

#### Allowlist Mode
- ✅ Only archives domains in the allowlist
- ✅ Popup shows "Allowlist Only (X domains)"
- ❌ Skips all other domains

#### Blocklist Mode  
- ✅ Archives all pages except blocked domains
- ✅ Popup shows "Block Specified Domains (X domains)"
- ❌ Skips domains in the blocklist

### Built-in Exclusions (Always Applied)
These are never archived regardless of mode:
- `chrome://` pages
- `about://` pages  
- Extension pages (`moz-extension://`)
- Data URLs (`data:`, `blob:`, `javascript:`)
- Static files (`.js`, `.css`, `.png`, etc.)
- Favicon requests

### Debugging Tips

#### Console Logs
- **Content script:** Check page console (`F12`)
- **Background script:** Check extension background page console
- **Settings page:** Right-click → "Inspect Element" 
- **Server:** Check terminal for archive requests

#### Common Issues
1. **Settings not saving** - Check chrome.storage permissions
2. **Domains not matching** - Verify pattern syntax (`*.domain.com`)
3. **Manual archive failing** - Ensure content script is loaded
4. **Pages still archiving in blocklist** - Check console for settings loading errors

### Test Scenarios

#### Scenario 1: Company Intranet Only
- Mode: Allowlist
- Domains: `*.company.com`, `intranet.local`
- Result: Only company pages archived

#### Scenario 2: Block Social Media
- Mode: Blocklist  
- Domains: `*.facebook.com`, `twitter.com`, `*.instagram.com`
- Result: Everything except social media archived

#### Scenario 3: Research Mode
- Mode: Allowlist
- Domains: `*.edu`, `*.wikipedia.org`, `stackoverflow.com`
- Result: Only educational/research sites archived

### Performance Testing

1. **Load Settings Speed:** Should load quickly in popup
2. **Archive Decision Speed:** No noticeable delay on page load
3. **Settings Persistence:** Survives browser restart
4. **Large Domain Lists:** Test with 50+ domains

### Success Criteria

- ✅ All three modes work correctly
- ✅ Domain patterns match as expected  
- ✅ Settings persist between sessions
- ✅ Manual archive always works
- ✅ UI shows current status correctly
- ✅ No console errors during normal operation
