/**
 * Settings module for Memoroku WebExtension (ES6 Module Version)
 * For use in background scripts, popup, and settings page
 */

// Default settings configuration
export const DEFAULT_SETTINGS = {
  archiveMode: 'all', // 'all', 'allowlist', 'blocklist'
  allowlistDomains: [],
  blocklistDomains: [],
  autoArchive: true,
  archiveDelay: 1000, // milliseconds
  excludePatterns: [
    // Default exclusion patterns (always applied)
    '^chrome:',
    '^moz-extension:',
    '^about:',
    '^data:',
    '^blob:',
    '^javascript:',
    'localhost:\\d+\/favicon\\.ico',
    '\\.(pdf|jpg|jpeg|png|gif|svg|ico|css|js|woff|woff2|ttf|eot)(\\?.*)?$'
  ]
};

/**
 * Get current settings from storage
 */
export async function getSettings() {
  try {
    const result = await chrome.storage.sync.get('memorokuSettings');
    const settings = result.memorokuSettings || DEFAULT_SETTINGS;
    
    // Ensure all default properties exist (for upgrades)
    return { ...DEFAULT_SETTINGS, ...settings };
  } catch (error) {
    console.error('Error loading settings:', error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Save settings to storage
 */
export async function saveSettings(settings) {
  try {
    await chrome.storage.sync.set({ memorokuSettings: settings });
    console.log('Settings saved successfully');
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
}

/**
 * Reset settings to defaults
 */
export async function resetSettings() {
  return await saveSettings(DEFAULT_SETTINGS);
}

/**
 * Extract domain from URL
 */
export function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.toLowerCase();
  } catch (error) {
    console.error('Invalid URL:', url);
    return null;
  }
}

/**
 * Check if a domain matches a pattern (supports wildcards)
 */
export function matchesDomain(domain, pattern) {
  // Convert pattern to regex (support * wildcards)
  const regexPattern = pattern
    .toLowerCase()
    .replace(/\./g, '\\.')
    .replace(/\*/g, '.*');
    
  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(domain);
}

/**
 * Add domain to allowlist
 */
export async function addToAllowlist(domain) {
  const settings = await getSettings();
  const cleanDomain = domain.toLowerCase().trim();
  
  if (!settings.allowlistDomains.includes(cleanDomain)) {
    settings.allowlistDomains.push(cleanDomain);
    settings.allowlistDomains.sort();
    await saveSettings(settings);
  }
}

/**
 * Remove domain from allowlist
 */
export async function removeFromAllowlist(domain) {
  const settings = await getSettings();
  const cleanDomain = domain.toLowerCase().trim();
  
  settings.allowlistDomains = settings.allowlistDomains.filter(d => d !== cleanDomain);
  await saveSettings(settings);
}

/**
 * Add domain to blocklist
 */
export async function addToBlocklist(domain) {
  const settings = await getSettings();
  const cleanDomain = domain.toLowerCase().trim();
  
  if (!settings.blocklistDomains.includes(cleanDomain)) {
    settings.blocklistDomains.push(cleanDomain);
    settings.blocklistDomains.sort();
    await saveSettings(settings);
  }
}

/**
 * Remove domain from blocklist
 */
export async function removeFromBlocklist(domain) {
  const settings = await getSettings();
  const cleanDomain = domain.toLowerCase().trim();
  
  settings.blocklistDomains = settings.blocklistDomains.filter(d => d !== cleanDomain);
  await saveSettings(settings);
}

/**
 * Get archive mode display name
 */
export function getArchiveModeDisplayName(mode) {
  const modeNames = {
    all: 'Archive All Pages',
    allowlist: 'Allowlist Only',
    blocklist: 'Block Specified Domains'
  };
  
  return modeNames[mode] || 'Unknown Mode';
}

/**
 * Check if a URL should be archived based on current settings
 */
export async function shouldArchiveUrl(url) {
  const settings = await getSettings();
  
  // Skip if auto-archive is disabled
  if (!settings.autoArchive) {
    return false;
  }
  
  // Check default exclusion patterns first
  const excludePatterns = settings.excludePatterns || DEFAULT_SETTINGS.excludePatterns;
  for (const pattern of excludePatterns) {
    if (new RegExp(pattern, 'i').test(url)) {
      return false;
    }
  }
  
  // Extract domain from URL
  const domain = extractDomain(url);
  if (!domain) {
    return false; // Invalid URL
  }
  
  // Apply mode-specific filtering
  switch (settings.archiveMode) {
    case 'all':
      return true;
      
    case 'allowlist':
      return settings.allowlistDomains.some(allowedDomain => 
        matchesDomain(domain, allowedDomain)
      );
      
    case 'blocklist':
      return !settings.blocklistDomains.some(blockedDomain => 
        matchesDomain(domain, blockedDomain)
      );
      
    default:
      console.warn('Unknown archive mode:', settings.archiveMode);
      return true; // Default to archiving
  }
}

/**
 * Listen for settings changes
 */
export function onSettingsChanged(callback) {
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync' && changes.memorokuSettings) {
      const newSettings = changes.memorokuSettings.newValue;
      const oldSettings = changes.memorokuSettings.oldValue;
      callback(newSettings, oldSettings);
    }
  });
}
