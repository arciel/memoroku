/**
 * Settings page script for Memoroku WebExtension
 * Handles the settings interface and user interactions
 */

import { 
  getSettings, 
  saveSettings, 
  resetSettings, 
  DEFAULT_SETTINGS,
  addToAllowlist,
  removeFromAllowlist,
  addToBlocklist,
  removeFromBlocklist,
  extractDomain
} from './settings-module.js';

// Initialize settings page
document.addEventListener('DOMContentLoaded', async () => {
  await loadSettings();
  setupEventListeners();
});

/**
 * Load current settings and populate the form
 */
async function loadSettings() {
  try {
    const settings = await getSettings();
    
    // Set archive mode
    const modeRadio = document.querySelector(`input[name="archiveMode"][value="${settings.archiveMode}"]`);
    if (modeRadio) {
      modeRadio.checked = true;
      updateModeSelection(settings.archiveMode);
    }
    
    // Set advanced settings
    document.getElementById('autoArchive').checked = settings.autoArchive;
    document.getElementById('archiveDelay').value = settings.archiveDelay;
    
    // Load domain lists
    renderDomainList('allowlist', settings.allowlistDomains);
    renderDomainList('blocklist', settings.blocklistDomains);
    
    console.log('Settings loaded successfully');
    
  } catch (error) {
    console.error('Error loading settings:', error);
    showStatus('Error loading settings', 'error');
  }
}

/**
 * Setup event listeners for form interactions
 */
function setupEventListeners() {
  // Archive mode radio buttons
  document.querySelectorAll('input[name="archiveMode"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      updateModeSelection(e.target.value);
      updateRadioSelection();
    });
  });
  
  // Radio option containers (for better UX)
  document.querySelectorAll('.radio-option').forEach(option => {
    option.addEventListener('click', (e) => {
      if (e.target.type !== 'radio') {
        const radio = option.querySelector('input[type="radio"]');
        if (radio) {
          radio.checked = true;
          updateModeSelection(radio.value);
          updateRadioSelection();
        }
      }
    });
  });
  
  // Domain list management
  document.getElementById('addAllowlist').addEventListener('click', () => {
    const input = document.getElementById('allowlistInput');
    addDomainToList('allowlist', input.value);
    input.value = '';
  });
  
  document.getElementById('addBlocklist').addEventListener('click', () => {
    const input = document.getElementById('blocklistInput');
    addDomainToList('blocklist', input.value);
    input.value = '';
  });
  
  // Enter key support for domain inputs
  document.getElementById('allowlistInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      document.getElementById('addAllowlist').click();
    }
  });
  
  document.getElementById('blocklistInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      document.getElementById('addBlocklist').click();
    }
  });
  
  // Main action buttons
  document.getElementById('saveSettings').addEventListener('click', handleSaveSettings);
  document.getElementById('resetSettings').addEventListener('click', handleResetSettings);
  document.getElementById('backToExtension').addEventListener('click', () => {
    window.close();
  });
}

/**
 * Update the UI based on selected archive mode
 */
function updateModeSelection(mode) {
  // Hide all mode-specific sections
  document.getElementById('allowlistSection').classList.add('hidden');
  document.getElementById('blocklistSection').classList.add('hidden');
  
  // Show relevant section
  if (mode === 'allowlist') {
    document.getElementById('allowlistSection').classList.remove('hidden');
  } else if (mode === 'blocklist') {
    document.getElementById('blocklistSection').classList.remove('hidden');
  }
}

/**
 * Update radio button visual selection
 */
function updateRadioSelection() {
  document.querySelectorAll('.radio-option').forEach(option => {
    const radio = option.querySelector('input[type="radio"]');
    if (radio.checked) {
      option.classList.add('selected');
    } else {
      option.classList.remove('selected');
    }
  });
}

/**
 * Render domain list in the UI
 */
function renderDomainList(type, domains) {
  const containerId = type === 'allowlist' ? 'allowlistDomains' : 'blocklistDomains';
  const container = document.getElementById(containerId);
  
  if (!domains || domains.length === 0) {
    container.innerHTML = '<div class="empty-state">No domains added yet</div>';
    return;
  }
  
  container.innerHTML = domains.map(domain => `
    <div class="domain-item">
      <span class="domain-name">${domain}</span>
      <div class="domain-actions">
        <button class="btn btn-danger btn-sm" onclick="removeDomainFromList('${type}', '${domain}')">
          Remove
        </button>
      </div>
    </div>
  `).join('');
}

/**
 * Add domain to specified list
 */
async function addDomainToList(type, domain) {
  if (!domain || !domain.trim()) {
    showStatus('Please enter a domain name', 'error');
    return;
  }
  
  const cleanDomain = domain.trim().toLowerCase();
  
  // Basic domain validation
  if (!isValidDomainPattern(cleanDomain)) {
    showStatus('Invalid domain format. Use examples like "example.com" or "*.example.com"', 'error');
    return;
  }
  
  try {
    if (type === 'allowlist') {
      await addToAllowlist(cleanDomain);
    } else {
      await addToBlocklist(cleanDomain);
    }
    
    // Refresh the display
    const settings = await getSettings();
    const domains = type === 'allowlist' ? settings.allowlistDomains : settings.blocklistDomains;
    renderDomainList(type, domains);
    
    showStatus(`Domain "${cleanDomain}" added to ${type}`, 'success');
    
  } catch (error) {
    console.error('Error adding domain:', error);
    showStatus('Error adding domain', 'error');
  }
}

/**
 * Remove domain from specified list
 */
window.removeDomainFromList = async function(type, domain) {
  try {
    if (type === 'allowlist') {
      await removeFromAllowlist(domain);
    } else {
      await removeFromBlocklist(domain);
    }
    
    // Refresh the display
    const settings = await getSettings();
    const domains = type === 'allowlist' ? settings.allowlistDomains : settings.blocklistDomains;
    renderDomainList(type, domains);
    
    showStatus(`Domain "${domain}" removed from ${type}`, 'success');
    
  } catch (error) {
    console.error('Error removing domain:', error);
    showStatus('Error removing domain', 'error');
  }
};

/**
 * Validate domain pattern
 */
function isValidDomainPattern(domain) {
  // Allow wildcards with *
  const pattern = /^(\*\.)?[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*$/;
  return pattern.test(domain);
}

/**
 * Handle save settings button
 */
async function handleSaveSettings() {
  try {
    const saveButton = document.getElementById('saveSettings');
    const originalText = saveButton.textContent;
    
    // Show saving state
    saveButton.disabled = true;
    saveButton.textContent = '💾 Saving...';
    
    // Collect form data
    const archiveMode = document.querySelector('input[name="archiveMode"]:checked')?.value || 'all';
    const autoArchive = document.getElementById('autoArchive').checked;
    const archiveDelay = parseInt(document.getElementById('archiveDelay').value) || 1000;
    
    // Get current domain lists
    const currentSettings = await getSettings();
    
    // Create new settings object
    const newSettings = {
      ...currentSettings,
      archiveMode,
      autoArchive,
      archiveDelay
    };
    
    // Save settings
    const success = await saveSettings(newSettings);
    
    if (success) {
      showStatus('✅ Settings saved successfully!', 'success');
    } else {
      throw new Error('Failed to save settings');
    }
    
    // Reset button
    saveButton.disabled = false;
    saveButton.textContent = originalText;
    
  } catch (error) {
    console.error('Error saving settings:', error);
    showStatus('❌ Error saving settings', 'error');
    
    // Reset button
    const saveButton = document.getElementById('saveSettings');
    saveButton.disabled = false;
    saveButton.textContent = '💾 Save Settings';
  }
}

/**
 * Handle reset settings button
 */
async function handleResetSettings() {
  const confirmed = confirm(
    'Are you sure you want to reset all settings to defaults?\n\n' +
    'This will:\n' +
    '• Set mode to "Archive All Pages"\n' +
    '• Clear all domain lists\n' +
    '• Reset advanced settings\n\n' +
    'This action cannot be undone.'
  );
  
  if (!confirmed) {
    return;
  }
  
  try {
    await resetSettings();
    await loadSettings();
    showStatus('Settings reset to defaults', 'success');
    
  } catch (error) {
    console.error('Error resetting settings:', error);
    showStatus('Error resetting settings', 'error');
  }
}

/**
 * Show status message
 */
function showStatus(message, type = 'success') {
  const statusEl = document.getElementById('status');
  statusEl.textContent = message;
  statusEl.className = `status status-${type}`;
  statusEl.classList.remove('hidden');
  
  // Auto-hide after 5 seconds
  setTimeout(() => {
    statusEl.classList.add('hidden');
  }, 5000);
}

// Initialize radio selection styling
setTimeout(() => {
  updateRadioSelection();
}, 100);
