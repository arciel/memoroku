/**
 * Popup script for Memoroku WebExtension
 * Handles user interaction in the extension popup
 */

import { getSettings, getArchiveModeDisplayName } from './settings-module.js';

const SERVER_URL = 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', () => {
    initializePopup();
    setupEventListeners();
    checkServerStatus();
    loadSettingsInfo();
});

/**
 * Initialize popup UI
 */
function initializePopup() {
    updateStatus('Ready', 'info');
}

/**
 * Setup event listeners for buttons
 */
function setupEventListeners() {
    document.getElementById('archiveBtn').addEventListener('click', handleArchive);
    document.getElementById('settingsBtn').addEventListener('click', handleSettings);
}

/**
 * Handle manual archive button click
 */
async function handleArchive() {
    const archiveBtn = document.getElementById('archiveBtn');
    const originalText = archiveBtn.textContent;
    
    try {
        // Disable button and show loading state
        archiveBtn.disabled = true;
        archiveBtn.textContent = '⏳ Archiving...';
        updateStatus('Archiving current page...', 'loading');
        
        // Get current active tab
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        const currentTab = tabs[0];
        
        if (!currentTab) {
            throw new Error('No active tab found');
        }
        
        // Send message to background script to archive current page
        const response = await new Promise((resolve, reject) => {
            chrome.runtime.sendMessage(
                { 
                    type: 'MANUAL_ARCHIVE',
                    tabId: currentTab.id 
                },
                (response) => {
                    if (chrome.runtime.lastError) {
                        reject(new Error(chrome.runtime.lastError.message));
                    } else {
                        resolve(response);
                    }
                }
            );
        });
        
        if (response.success) {
            updateStatus('✅ Page archived successfully!', 'success');
            
            // Auto-hide success message after 3 seconds
            setTimeout(() => {
                updateStatus('Ready', 'info');
            }, 3000);
            
        } else {
            throw new Error(response.error || 'Unknown error occurred');
        }
        
    } catch (error) {
        console.error('Archive failed:', error);
        updateStatus(`❌ Archive failed: ${error.message}`, 'error');
        
        // Auto-hide error message after 5 seconds
        setTimeout(() => {
            updateStatus('Ready', 'info');
        }, 5000);
        
    } finally {
        // Re-enable button
        archiveBtn.disabled = false;
        archiveBtn.textContent = originalText;
    }
}

/**
 * Handle settings button click
 */
function handleSettings() {
    chrome.runtime.openOptionsPage();
}

/**
 * Update status message
 */
function updateStatus(message, type = 'info') {
    const statusEl = document.getElementById('status');
    statusEl.textContent = message;
    statusEl.className = `status status-${type}`;
    statusEl.classList.remove('hidden');
}

/**
 * Check if server is running
 */
async function checkServerStatus() {
    const serverStatusEl = document.getElementById('serverStatus');
    
    try {
        const response = await fetch(`${SERVER_URL}/api/health`, {
            method: 'GET',
            signal: AbortSignal.timeout(5000) // 5 second timeout
        });
        
        if (response.ok) {
            serverStatusEl.textContent = '🟢 Online';
            serverStatusEl.style.color = '#28a745';
        } else {
            throw new Error(`Server returned ${response.status}`);
        }
        
    } catch (error) {
        console.warn('Server status check failed:', error);
        serverStatusEl.textContent = '🔴 Offline';
        serverStatusEl.style.color = '#dc3545';
    }
}

/**
 * Load and display settings information
 */
async function loadSettingsInfo() {
    try {
        const settings = await getSettings();
        
        // Update archive mode display
        const modeDisplay = getArchiveModeDisplayName(settings.archiveMode);
        const archiveModeEl = document.getElementById('archiveModeStatus');
        archiveModeEl.textContent = modeDisplay;
        
        // Color-code the mode
        if (settings.archiveMode === 'allowlist') {
            archiveModeEl.style.color = '#28a745'; // Green
        } else if (settings.archiveMode === 'blocklist') {
            archiveModeEl.style.color = '#ffc107'; // Yellow
        } else {
            archiveModeEl.style.color = '#007bff'; // Blue
        }
        
        // Update auto-archive status
        const autoArchiveEl = document.getElementById('autoArchiveStatus');
        autoArchiveEl.textContent = settings.autoArchive ? 'Enabled' : 'Disabled';
        autoArchiveEl.style.color = settings.autoArchive ? '#28a745' : '#dc3545';
        
        // Show domain count for allowlist/blocklist modes
        if (settings.archiveMode === 'allowlist' && settings.allowlistDomains.length > 0) {
            archiveModeEl.textContent += ` (${settings.allowlistDomains.length} domains)`;
        } else if (settings.archiveMode === 'blocklist' && settings.blocklistDomains.length > 0) {
            archiveModeEl.textContent += ` (${settings.blocklistDomains.length} domains)`;
        }
        
    } catch (error) {
        console.error('Error loading settings info:', error);
        document.getElementById('archiveModeStatus').textContent = 'Error';
        document.getElementById('autoArchiveStatus').textContent = 'Error';
    }
}

console.log('Memoroku popup script loaded');
