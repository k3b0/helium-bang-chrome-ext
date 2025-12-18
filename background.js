// Helium Bangs Extension - Background Service Worker

const BANGS_API_URL = 'https://services.helium.imput.net/bangs.json';
const CACHE_INTERVALS = {
  daily: 24 * 60 * 60 * 1000,    // 24 hours
  weekly: 7 * 24 * 60 * 60 * 1000,  // 7 days
  monthly: 30 * 24 * 60 * 60 * 1000  // 30 days
};

// Initialize on install
chrome.runtime.onInstalled.addListener(() => {
  console.log('Helium Bangs Extension installed');
  fetchAndCacheBangs();
  setupAlarm();
});

// Initialize on startup
chrome.runtime.onStartup.addListener(() => {
  console.log('Helium Bangs Extension started');
  checkCacheAndRefresh();
  setupAlarm();
});

// Handle alarm for periodic refresh
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'refreshBangs') {
    console.log('Alarm triggered: checking cache freshness');
    checkCacheAndRefresh();
  }
});

// Listen for tab activation
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const tab = await chrome.tabs.get(activeInfo.tabId);
  if (tab.url) {
    updateIconForUrl(tab.url, activeInfo.tabId);
  }
});

// Listen for tab URL changes
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    updateIconForUrl(tab.url, tabId);
  }
});

// Setup alarm for periodic cache refresh
async function setupAlarm() {
  const { cacheRefreshInterval } = await chrome.storage.sync.get({ cacheRefreshInterval: 'daily' });
  const intervalMs = CACHE_INTERVALS[cacheRefreshInterval] || CACHE_INTERVALS.daily;
  const intervalMinutes = intervalMs / (60 * 1000);
  
  chrome.alarms.create('refreshBangs', {
    periodInMinutes: intervalMinutes
  });
  console.log(`Alarm set: refresh every ${cacheRefreshInterval}`);
}

// Check cache age and refresh if needed
async function checkCacheAndRefresh() {
  const { bangsCacheTimestamp, cacheRefreshInterval } = await chrome.storage.local.get(['bangsCacheTimestamp']).then(
    localData => chrome.storage.sync.get({ cacheRefreshInterval: 'daily' }).then(
      syncData => ({ ...localData, ...syncData })
    )
  );
  
  const maxAge = CACHE_INTERVALS[cacheRefreshInterval] || CACHE_INTERVALS.daily;
  const now = Date.now();
  
  if (!bangsCacheTimestamp || (now - bangsCacheTimestamp) > maxAge) {
    console.log('Cache expired or missing, fetching fresh data');
    await fetchAndCacheBangs();
  } else {
    console.log('Cache is fresh');
  }
}

// Fetch bangs.json and cache it
async function fetchAndCacheBangs() {
  try {
    console.log('Fetching bangs from API...');
    const response = await fetch(BANGS_API_URL);
    
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }
    
    // The file has JS comments and trailing commas, so we need to clean it
    let text = await response.text();
    
    // Remove single-line comments (// ...)
    text = text.replace(/^\s*\/\/.*$/gm, '');
    
    // Find the start of the JSON array
    const jsonStart = text.indexOf('[');
    if (jsonStart === -1) {
      throw new Error('Could not find JSON array in response');
    }
    text = text.slice(jsonStart);
    
    // Remove trailing commas (valid in JS, invalid in JSON)
    text = text.replace(/,(\s*[\]}])/g, '$1');
    
    const bangsData = JSON.parse(text);
    
    await chrome.storage.local.set({
      bangsCache: bangsData,
      bangsCacheTimestamp: Date.now()
    });
    
    console.log(`Cached ${bangsData.length} bangs`);
    
    // Update icon for current tab after refresh
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeTab?.url) {
      updateIconForUrl(activeTab.url, activeTab.id);
    }
    
    return bangsData;
  } catch (error) {
    console.error('Failed to fetch bangs:', error);
    return null;
  }
}

// Find bangs matching a hostname
function findBangsForHostname(bangsCache, hostname) {
  if (!bangsCache || !hostname) return [];
  
  // Normalize hostname (remove www. prefix for better matching)
  const normalizedHostname = hostname.replace(/^www\./, '').toLowerCase();
  
  return bangsCache.filter(bang => {
    if (!bang.u) return false;
    try {
      const bangUrl = new URL(bang.u.replace('{searchTerms}', 'test'));
      const bangHostname = bangUrl.hostname.replace(/^www\./, '').toLowerCase();
      return bangHostname.includes(normalizedHostname) || normalizedHostname.includes(bangHostname);
    } catch {
      // If URL parsing fails, do simple string match
      return bang.u.toLowerCase().includes(normalizedHostname);
    }
  });
}

// Update icon and badge for a URL
async function updateIconForUrl(url, tabId) {
  try {
    // Skip chrome:// and other special URLs
    if (!url || !url.startsWith('http')) {
      await setInactiveIcon(tabId);
      return;
    }
    
    const hostname = new URL(url).hostname;
    const { bangsCache } = await chrome.storage.local.get(['bangsCache']);
    
    if (!bangsCache) {
      await setInactiveIcon(tabId);
      return;
    }
    
    const matchingBangs = findBangsForHostname(bangsCache, hostname);
    
    if (matchingBangs.length > 0) {
      await setActiveIcon(tabId, matchingBangs.length);
    } else {
      await setInactiveIcon(tabId);
    }
  } catch (error) {
    console.error('Error updating icon:', error);
    await setInactiveIcon(tabId);
  }
}

// Set active (blue) icon with badge count
async function setActiveIcon(tabId, count) {
  await chrome.action.setIcon({
    tabId,
    path: {
      16: 'images/icon-active-16.png',
      48: 'images/icon-active-48.png',
      128: 'images/icon-active-128.png'
    }
  });
  
  await chrome.action.setBadgeText({
    tabId,
    text: count.toString()
  });
  
  await chrome.action.setBadgeBackgroundColor({
    tabId,
    color: '#152671'
  });
}

// Set inactive (grey) icon with no badge
async function setInactiveIcon(tabId) {
  await chrome.action.setIcon({
    tabId,
    path: {
      16: 'images/icon-inactive-16.png',
      48: 'images/icon-inactive-48.png',
      128: 'images/icon-inactive-128.png'
    }
  });
  
  await chrome.action.setBadgeText({
    tabId,
    text: ''
  });
}

// Export for use by popup (message passing)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getBangsForTab') {
    handleGetBangsForTab(request.tabId).then(sendResponse);
    return true; // Async response
  }
  
  if (request.action === 'forceRefresh') {
    fetchAndCacheBangs().then(() => sendResponse({ success: true }));
    return true; // Async response
  }
  
  if (request.action === 'updateAlarm') {
    setupAlarm().then(() => sendResponse({ success: true }));
    return true; // Async response
  }
});

async function handleGetBangsForTab(tabId) {
  try {
    const tab = await chrome.tabs.get(tabId);
    if (!tab.url || !tab.url.startsWith('http')) {
      return { bangs: [], hostname: null };
    }
    
    const hostname = new URL(tab.url).hostname;
    const { bangsCache } = await chrome.storage.local.get(['bangsCache']);
    
    if (!bangsCache) {
      return { bangs: [], hostname };
    }
    
    const matchingBangs = findBangsForHostname(bangsCache, hostname);
    return { bangs: matchingBangs, hostname };
  } catch (error) {
    console.error('Error getting bangs for tab:', error);
    return { bangs: [], hostname: null };
  }
}

