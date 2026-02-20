/* ────────────────────────────────────────────────
   Kindle Page Capture – Background Service Worker
   ──────────────────────────────────────────────── */

// Listen for installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('Kindle Page Capture extension installed.');
});

// Future: handle any messages from popup or content script if needed
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'ping') {
    sendResponse({ status: 'alive' });
  }
  return true;
});
