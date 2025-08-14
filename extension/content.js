/**
 * Content script for Memoroku WebExtension
 * Extracts page content and metadata when document is ready
 */
 import { getSettings, shouldArchiveUrl } from './settings-module.js';

// Auto-archive on page load (document_idle)
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  checkAndArchive();
} else {
  document.addEventListener('DOMContentLoaded', checkAndArchive);
}

/**
 * Check settings and conditionally archive
 */
async function checkAndArchive() {
  try {
    const settings = await getSettings();
    const shouldArchive = await shouldArchiveUrl(window.location.href);
    
    if (shouldArchive) {
      setTimeout(extractAndArchive, settings.archiveDelay || 1000);
    } else {
      console.log('Skipping archive due to settings:', window.location.href);
    }
  } catch (error) {
    console.error('Error checking archive settings:', error);
    // Fallback to archiving if settings check fails
    setTimeout(extractAndArchive, 1000);
  }
}

// Listen for manual extraction requests from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'EXTRACT_PAGE_DATA') {
    try {
      const pageData = extractPageData();
      sendResponse({ success: true, data: pageData });
    } catch (error) {
      console.error('Error extracting page data:', error);
      sendResponse({ success: false, error: error.message });
    }
    return true;
  }
});

/**
 * Extract page data and send to background for archiving
 */
function extractAndArchive() {
  try {
    const pageData = extractPageData();
    
    // Send to background script for processing
    chrome.runtime.sendMessage({
      type: 'ARCHIVE_PAGE',
      data: pageData
    }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Archive request failed:', chrome.runtime.lastError.message);
        return;
      }
      
      if (response && response.success) {
        console.log('Page archived successfully');
      } else {
        console.error('Archive failed:', response?.error);
      }
    });
    
  } catch (error) {
    console.error('Error in extractAndArchive:', error);
  }
}

/**
 * Extract comprehensive page data
 */
function extractPageData() {
  const now = new Date();
  
  return {
    url: window.location.href,
    title: document.title,
    html: document.documentElement.outerHTML,
    timestamp: now.toISOString(),
    timestampUnix: Math.floor(now.getTime() / 1000),
    referrer: document.referrer || null,
    userAgent: navigator.userAgent,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight
    },
    metadata: {
      description: getMetaContent('description'),
      keywords: getMetaContent('keywords'),
      author: getMetaContent('author'),
      ogTitle: getMetaContent('og:title'),
      ogDescription: getMetaContent('og:description'),
      ogImage: getMetaContent('og:image'),
      canonicalUrl: getCanonicalUrl()
    },
    performance: getPerformanceMetrics(),
    documentStats: getDocumentStats()
  };
}

/**
 * Get meta tag content by name or property
 */
function getMetaContent(name) {
  const meta = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`);
  return meta ? meta.getAttribute('content') : null;
}

/**
 * Get canonical URL
 */
function getCanonicalUrl() {
  const canonical = document.querySelector('link[rel="canonical"]');
  return canonical ? canonical.getAttribute('href') : null;
}

/**
 * Get basic performance metrics
 */
function getPerformanceMetrics() {
  if (!window.performance || !window.performance.timing) {
    return null;
  }
  
  const timing = window.performance.timing;
  return {
    loadTime: timing.loadEventEnd - timing.navigationStart,
    domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
    firstPaint: getFirstPaintTime()
  };
}

/**
 * Get first paint time if available
 */
function getFirstPaintTime() {
  if (window.performance && window.performance.getEntriesByType) {
    const paintEntries = window.performance.getEntriesByType('paint');
    const firstPaint = paintEntries.find(entry => entry.name === 'first-paint');
    return firstPaint ? firstPaint.startTime : null;
  }
  return null;
}

/**
 * Get document statistics
 */
function getDocumentStats() {
  return {
    characterCount: document.documentElement.outerHTML.length,
    wordCount: estimateWordCount(),
    imageCount: document.images.length,
    linkCount: document.links.length,
    scriptCount: document.scripts.length,
    stylesheetCount: document.styleSheets.length
  };
}

/**
 * Estimate word count from visible text
 */
function estimateWordCount() {
  const textContent = document.body ? document.body.textContent || document.body.innerText : '';
  return textContent.trim().split(/\s+/).filter(word => word.length > 0).length;
}



console.log('Memoroku content script loaded');
