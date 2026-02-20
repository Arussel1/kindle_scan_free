/* ────────────────────────────────────────────────
   Kindle Page Capture – Content Script
   Injected into Kindle Cloud Reader
   ──────────────────────────────────────────────── */

(() => {
  // Create a small floating badge to show capture status
  const badge = document.createElement('div');
  badge.id = 'kpc-badge';
  badge.innerHTML = `
    <div id="kpc-badge-inner">
      <span id="kpc-icon">📖</span>
      <span id="kpc-text">Kindle Capture Ready</span>
    </div>
  `;
  document.body.appendChild(badge);

  // Animate the badge in, then fade it out after 3 seconds
  setTimeout(() => {
    badge.classList.add('kpc-visible');
  }, 500);

  setTimeout(() => {
    badge.classList.remove('kpc-visible');
  }, 4000);

  /**
   * Turn to the next page in Kindle Cloud Reader.
   * Tries multiple strategies:
   * 1. Simulate pressing the Right Arrow key (most reliable)
   * 2. Click the next-page tap zone if it exists
   */
  function turnPageNext() {
    // Strategy 1: keyboard Right Arrow — Kindle Cloud Reader listens for this
    const keydownEvent = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      code: 'ArrowRight',
      keyCode: 39,
      which: 39,
      bubbles: true,
      cancelable: true
    });
    document.dispatchEvent(keydownEvent);

    const keyupEvent = new KeyboardEvent('keyup', {
      key: 'ArrowRight',
      code: 'ArrowRight',
      keyCode: 39,
      which: 39,
      bubbles: true,
      cancelable: true
    });
    document.dispatchEvent(keyupEvent);

    // Strategy 2: also try clicking the next-page area as a backup
    // Kindle Cloud Reader has various selectors depending on version
    const nextPageSelectors = [
      '#kindleReader_pageTurnAreaRight',
      '#kindleReader_pageTurnAreaNext',
      '[class*="right-page-turn"]',
      '[class*="page-turn-right"]',
      '[data-action="next-page"]',
      '.nextPage',
      '#kr-pane-next'
    ];

    for (const selector of nextPageSelectors) {
      const el = document.querySelector(selector);
      if (el) {
        el.click();
        break;
      }
    }
  }

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'getPageInfo') {
      // Try to extract current page/location info from Kindle reader DOM
      const locationSelectors = [
        '#kindleReader_footer_message',
        '.kindleReader_footer_message',
        '[class*="location"]',
        '[class*="pageNumber"]',
        '#kp-notebook-annotations-pane',
        '.a-row.a-spacing-top-micro'
      ];

      let pageText = null;
      for (const sel of locationSelectors) {
        const el = document.querySelector(sel);
        if (el && el.textContent.trim()) {
          pageText = el.textContent.trim();
          break;
        }
      }

      sendResponse({
        title: document.title || 'Unknown',
        pageText: pageText,
        url: window.location.href
      });
    }

    if (message.type === 'turnPage') {
      turnPageNext();
      sendResponse({ success: true });
    }

    if (message.type === 'showCaptured') {
      // Flash the badge to confirm capture
      badge.classList.add('kpc-visible');
      const text = document.getElementById('kpc-text');
      if (text) text.textContent = `Page captured! (${message.count} total)`;
      setTimeout(() => badge.classList.remove('kpc-visible'), 2000);
      sendResponse({ success: true });
    }

    return true;
  });
})();
