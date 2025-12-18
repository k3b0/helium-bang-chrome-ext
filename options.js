// Helium Bangs Extension - Options Script

document.addEventListener('DOMContentLoaded', async () => {
  const refreshIntervalSelect = document.getElementById('refreshInterval');
  const refreshNowButton = document.getElementById('refreshNow');
  const bangsCountSpan = document.getElementById('bangsCount');
  const lastUpdatedSpan = document.getElementById('lastUpdated');
  const statusMessage = document.getElementById('statusMessage');
  
  // Load current settings
  await loadSettings();
  await loadCacheInfo();
  
  // Handle interval change
  refreshIntervalSelect.addEventListener('change', async () => {
    const interval = refreshIntervalSelect.value;
    
    await chrome.storage.sync.set({ cacheRefreshInterval: interval });
    
    // Notify background to update alarm
    await chrome.runtime.sendMessage({ action: 'updateAlarm' });
    
    showStatus('Settings saved', 'success');
  });
  
  // Handle refresh button
  refreshNowButton.addEventListener('click', async () => {
    refreshNowButton.disabled = true;
    refreshNowButton.textContent = 'Refreshing...';
    
    try {
      await chrome.runtime.sendMessage({ action: 'forceRefresh' });
      await loadCacheInfo();
      showStatus('Bangs refreshed successfully!', 'success');
    } catch (error) {
      console.error('Refresh failed:', error);
      showStatus('Failed to refresh. Please try again.', 'error');
    } finally {
      refreshNowButton.disabled = false;
      refreshNowButton.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M23 4v6h-6M1 20v-6h6"/>
          <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
        </svg>
        Refresh Now
      `;
    }
  });
});

async function loadSettings() {
  const { cacheRefreshInterval } = await chrome.storage.sync.get({ 
    cacheRefreshInterval: 'daily' 
  });
  
  document.getElementById('refreshInterval').value = cacheRefreshInterval;
}

async function loadCacheInfo() {
  const { bangsCache, bangsCacheTimestamp } = await chrome.storage.local.get([
    'bangsCache',
    'bangsCacheTimestamp'
  ]);
  
  const bangsCountSpan = document.getElementById('bangsCount');
  const lastUpdatedSpan = document.getElementById('lastUpdated');
  
  if (bangsCache && Array.isArray(bangsCache)) {
    bangsCountSpan.textContent = bangsCache.length.toLocaleString();
  } else {
    bangsCountSpan.textContent = 'Not cached';
  }
  
  if (bangsCacheTimestamp) {
    const date = new Date(bangsCacheTimestamp);
    lastUpdatedSpan.textContent = formatDate(date);
  } else {
    lastUpdatedSpan.textContent = 'Never';
  }
}

function formatDate(date) {
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffMins < 1) {
    return 'Just now';
  } else if (diffMins < 60) {
    return `${diffMins} minute${diffMins === 1 ? '' : 's'} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
  } else {
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  }
}

function showStatus(message, type) {
  const statusMessage = document.getElementById('statusMessage');
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
  
  // Auto-hide after 3 seconds
  setTimeout(() => {
    statusMessage.className = 'status-message';
  }, 3000);
}

