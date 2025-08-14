/**
 * Background script for Memoroku WebExtension
 * Handles communication between content script and server API
 */

import { getSettings } from './settings-module.js';

const SERVER_URL = 'http://localhost:3000';

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'ARCHIVE_PAGE') {
    archivePage(message.data, sender.tab)
      .then(result => sendResponse({ success: true, result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep message channel open for async response
  }
  
  if (message.type === 'MANUAL_ARCHIVE') {
    const tabId = message.tabId;
    if (!tabId) {
      sendResponse({ success: false, error: 'No tab ID provided' });
      return;
    }
    
    handleManualArchive(tabId)
      .then(result => sendResponse({ success: true, result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
});

/**
 * Archive page data to server
 */
async function archivePage(pageData, tab) {
  try {
    const response = await fetch(`${SERVER_URL}/api/archive`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...pageData,
        tabId: tab.id,
        tabUrl: tab.url
      })
    });
    
    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}: ${response.statusText}`);
    }
    
    const result = await response.json();
    console.log('Page archived successfully:', result);
    return result;
    
  } catch (error) {
    console.error('Failed to archive page:', error);
    throw error;
  }
}

/**
 * Handle manual archive request from popup
 */
async function handleManualArchive(tabId) {
  return new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tabId, { type: 'EXTRACT_PAGE_DATA' }, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      
      if (!response || !response.success) {
        reject(new Error('Failed to extract page data'));
        return;
      }
      
      chrome.tabs.get(tabId, (tab) => {
        archivePage(response.data, tab)
          .then(resolve)
          .catch(reject);
      });
    });
  });
}

// Log extension startup
console.log('Memoroku background script loaded');
