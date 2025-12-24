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
    const normalizedHostname = hostname.replace(/^www\./, '').toLowerCase();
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
    
    // Categorize bangs into direct and related
    const { direct, related } = categorizeBangs(response.bangs, normalizedHostname);
    
    // Display bangs
    displayBangs(direct, related);
    
  } catch (error) {
    console.error('Error loading bangs:', error);
    showEmptyState('Error loading bangs', 'Please try refreshing the page.');
  }
});

function categorizeBangs(bangs, hostname) {
  const direct = [];
  const related = [];
  
  // Get the main domain name (e.g., "github" from "github.com")
  const domainName = hostname.split('.')[0].toLowerCase();
  
  bangs.forEach(bang => {
    if (!bang.u) {
      related.push(bang);
      return;
    }
    
    try {
      const bangUrl = new URL(bang.u.replace('{searchTerms}', 'test'));
      const bangHostname = bangUrl.hostname.replace(/^www\./, '').toLowerCase();
      
      // Must match hostname
      if (bangHostname !== hostname) {
        related.push(bang);
        return;
      }
      
      // Check if it's a scoped/specific search (not generic site search)
      const urlLower = bang.u.toLowerCase();
      const siteName = (bang.s || '').toLowerCase();
      
      // Indicators of a specific/scoped search:
      // - URL contains repo:, user:, org:, etc.
      // - URL has deep paths (more than /search or /s)
      // - URL contains sitesearch= (using Google to search another site)
      // - URL contains cx= (Google Custom Search for another site)
      // - Site name doesn't contain the domain name
      const hasRepoScope = /repo:|user:|org:|owner:/.test(urlLower);
      const hasDeepPath = bangUrl.pathname.split('/').filter(p => p && p !== 'search' && p !== 's').length > 0;
      const hasSiteSearch = urlLower.includes('sitesearch=') || urlLower.includes('cx=');
      const siteMatchesDomain = siteName.includes(domainName) || domainName.includes(siteName.split(' ')[0]);
      
      if (hasRepoScope || hasSiteSearch || (hasDeepPath && !siteMatchesDomain)) {
        related.push(bang);
      } else {
        direct.push(bang);
      }
    } catch {
      related.push(bang);
    }
  });
  
  // Sort each category by site name
  direct.sort((a, b) => (a.s || '').localeCompare(b.s || ''));
  related.sort((a, b) => (a.s || '').localeCompare(b.s || ''));
  
  return { direct, related };
}

function displayBangs(direct, related) {
  const contentDiv = document.getElementById('content');
  
  let html = '';
  
  if (direct.length > 0) {
    html += `
      <div class="section-header">Direct</div>
      <div class="bangs-list">
        ${renderBangItems(direct)}
      </div>
    `;
  }
  
  if (related.length > 0) {
    html += `
      <div class="section-header${direct.length > 0 ? ' section-header-spaced' : ''}">Related</div>
      <div class="bangs-list">
        ${renderBangItems(related)}
      </div>
    `;
  }
  
  contentDiv.innerHTML = html;
}

function renderBangItems(bangs) {
  return bangs.map(bang => `
    <div class="bang-item">
      <div class="bang-site">${escapeHtml(bang.s || 'Unknown')}</div>
      <div class="bang-triggers">
        ${(bang.ts || []).map(trigger => `
          <span class="bang-trigger">!${escapeHtml(trigger)}</span>
        `).join('')}
      </div>
    </div>
  `).join('');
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
