// Helium Bangs Extension - Popup Script

document.addEventListener('DOMContentLoaded', async () => {
  const contentDiv = document.getElementById('content');
  const currentSiteSpan = document.getElementById('currentSite');
  const settingsLink = document.getElementById('settingsLink');
  
  // Open settings in new tab
  settingsLink.addEventListener('click', (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });
  
  try {
    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab || !tab.url || !tab.url.startsWith('http')) {
      currentSiteSpan.textContent = 'Not a web page';
      showEmptyState('This page type is not supported', 'Bangs are only available for regular web pages.');
      return;
    }
    
    const hostname = new URL(tab.url).hostname;
    currentSiteSpan.textContent = hostname;
    
    // Request bangs from background script
    const response = await chrome.runtime.sendMessage({
      action: 'getBangsForTab',
      tabId: tab.id
    });
    
    if (!response || response.bangs.length === 0) {
      showEmptyState('No bangs available', `There are no Helium bangs configured for ${hostname}`);
      return;
    }
    
    // Display bangs
    displayBangs(response.bangs);
    
  } catch (error) {
    console.error('Error loading bangs:', error);
    showEmptyState('Error loading bangs', 'Please try refreshing the page.');
  }
});

function displayBangs(bangs) {
  const contentDiv = document.getElementById('content');
  
  // Sort bangs by site name
  bangs.sort((a, b) => (a.s || '').localeCompare(b.s || ''));
  
  const html = `
    <div class="bangs-list">
      ${bangs.map(bang => `
        <div class="bang-item">
          <div class="bang-site">${escapeHtml(bang.s || 'Unknown')}</div>
          <div class="bang-triggers">
            ${(bang.ts || []).map(trigger => `
              <span class="bang-trigger">!${escapeHtml(trigger)}</span>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;
  
  contentDiv.innerHTML = html;
}

function showEmptyState(title, message) {
  const contentDiv = document.getElementById('content');
  
  contentDiv.innerHTML = `
    <div class="empty-state">
      <div class="empty-state-icon">!</div>
      <div class="empty-state-title">${escapeHtml(title)}</div>
      <div class="empty-state-text">${escapeHtml(message)}</div>
    </div>
  `;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

