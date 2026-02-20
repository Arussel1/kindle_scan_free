/* ────────────────────────────────────────────────
   Kindle Page Capture – Popup Script
   ──────────────────────────────────────────────── */

const capturedPages = [];
let autoCapturing = false;
let stopRequested = false;

// DOM refs
const captureBtn      = document.getElementById('captureBtn');
const downloadBtn     = document.getElementById('downloadBtn');
const clearBtn        = document.getElementById('clearBtn');
const pageCountEl     = document.getElementById('pageCount');
const thumbnailsEl    = document.getElementById('thumbnails');
const progressEl      = document.getElementById('progressOverlay');
const progressText    = document.getElementById('progressText');
const totalPagesInput = document.getElementById('totalPages');
const captureDelayInput = document.getElementById('captureDelay');
const autoStartBtn    = document.getElementById('autoStartBtn');
const autoStopBtn     = document.getElementById('autoStopBtn');
const autoProgressEl  = document.getElementById('autoProgress');
const autoProgressFill = document.getElementById('autoProgressFill');
const autoProgressText = document.getElementById('autoProgressText');

/* ── Helper: get active tab ──────────────────── */
async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

/* ── Helper: capture current visible tab ─────── */
async function captureCurrentTab() {
  const tab = await getActiveTab();
  const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, {
    format: 'png',
    quality: 100
  });
  capturedPages.push(dataUrl);
  updateUI();
  return dataUrl;
}

/* ── Helper: send message to content script ──── */
async function sendToContent(tab, message) {
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tab.id, message, (response) => {
      resolve(response);
    });
  });
}

/* ── Helper: turn page via content script ────── */
async function turnPage() {
  const tab = await getActiveTab();
  await sendToContent(tab, { type: 'turnPage' });
}

/* ── Manual Capture ──────────────────────────── */
captureBtn.addEventListener('click', async () => {
  captureBtn.disabled = true;
  captureBtn.textContent = 'Capturing…';

  try {
    await captureCurrentTab();
    flashButton(captureBtn, '✓ Captured!', 'btn btn-primary');
  } catch (err) {
    console.error('Capture failed:', err);
    flashButton(captureBtn, '✗ Error', 'btn btn-primary');
  }
});

/* ── Auto Capture ────────────────────────────── */
autoStartBtn.addEventListener('click', async () => {
  const totalPages = parseInt(totalPagesInput.value, 10);
  const delay = parseFloat(captureDelayInput.value) * 1000;

  if (isNaN(totalPages) || totalPages < 1) {
    alert('Please enter a valid page count.');
    return;
  }
  if (isNaN(delay) || delay < 500) {
    alert('Delay must be at least 0.5 seconds.');
    return;
  }

  autoCapturing = true;
  stopRequested = false;
  setAutoUI(true);

  autoProgressEl.style.display = 'flex';

  for (let i = 0; i < totalPages; i++) {
    if (stopRequested) {
      break;
    }

    // Update progress
    autoProgressText.textContent = `${i + 1} / ${totalPages}`;
    autoProgressFill.style.width = `${((i + 1) / totalPages) * 100}%`;

    try {
      // Capture current page
      await captureCurrentTab();

      // Notify content script
      const tab = await getActiveTab();
      await sendToContent(tab, { type: 'showCaptured', count: capturedPages.length });

      // If not the last page, turn the page and wait
      if (i < totalPages - 1) {
        await turnPage();
        await sleep(delay);
      }
    } catch (err) {
      console.error(`Auto-capture failed on page ${i + 1}:`, err);
      // Try to continue anyway
      try {
        await turnPage();
        await sleep(delay);
      } catch (_) {}
    }
  }

  autoCapturing = false;
  setAutoUI(false);
  autoProgressText.textContent = stopRequested
    ? `Stopped – ${capturedPages.length} pages captured`
    : `Done – ${capturedPages.length} pages captured!`;
});

autoStopBtn.addEventListener('click', () => {
  stopRequested = true;
  autoStopBtn.disabled = true;
  autoStopBtn.textContent = 'Stopping…';
});

function setAutoUI(running) {
  autoStartBtn.disabled = running;
  autoStopBtn.disabled = !running;
  captureBtn.disabled = running;
  totalPagesInput.disabled = running;
  captureDelayInput.disabled = running;

  if (!running) {
    autoStopBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="6" y="6" width="12" height="12"/>
      </svg>
      Stop`;
  }
}

/* ── Download as PDF ─────────────────────────── */
downloadBtn.addEventListener('click', async () => {
  if (capturedPages.length === 0) return;

  progressEl.style.display = 'flex';
  progressText.textContent = 'Generating PDF…';

  await sleep(100);

  try {
    const { jsPDF } = window.jspdf;

    const firstImg = await loadImage(capturedPages[0]);
    const aspectRatio = firstImg.width / firstImg.height;

    const pageWidth  = 210;
    const pageHeight = pageWidth / aspectRatio;

    const pdf = new jsPDF({
      orientation: aspectRatio >= 1 ? 'landscape' : 'portrait',
      unit: 'mm',
      format: [pageWidth, pageHeight]
    });

    for (let i = 0; i < capturedPages.length; i++) {
      progressText.textContent = `Adding page ${i + 1} of ${capturedPages.length}…`;

      if (i > 0) {
        pdf.addPage([pageWidth, pageHeight]);
      }

      pdf.addImage(capturedPages[i], 'PNG', 0, 0, pageWidth, pageHeight);
    }

    progressText.textContent = 'Saving…';
    await sleep(50);

    const blob = pdf.output('blob');
    const url  = URL.createObjectURL(blob);
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');

    chrome.downloads.download({
      url: url,
      filename: `kindle-capture-${timestamp}.pdf`,
      saveAs: true
    });

    progressEl.style.display = 'none';
  } catch (err) {
    console.error('PDF generation failed:', err);
    progressText.textContent = 'Error generating PDF';
    setTimeout(() => { progressEl.style.display = 'none'; }, 2000);
  }
});

/* ── Clear all captures ──────────────────────── */
clearBtn.addEventListener('click', () => {
  if (!confirm('Clear all captured pages?')) return;
  capturedPages.length = 0;
  autoProgressEl.style.display = 'none';
  updateUI();
});

/* ── UI helpers ──────────────────────────────── */
function updateUI() {
  pageCountEl.textContent = capturedPages.length;
  downloadBtn.disabled = capturedPages.length === 0;
  clearBtn.disabled    = capturedPages.length === 0;
  renderThumbnails();
}

function renderThumbnails() {
  if (capturedPages.length === 0) {
    thumbnailsEl.innerHTML = '<p class="empty-state">Captured pages will appear here</p>';
    return;
  }

  thumbnailsEl.innerHTML = '';
  capturedPages.forEach((dataUrl, idx) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'thumb-wrapper';

    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = `Page ${idx + 1}`;

    const num = document.createElement('span');
    num.className = 'thumb-number';
    num.textContent = idx + 1;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'thumb-remove';
    removeBtn.textContent = '×';
    removeBtn.title = 'Remove this page';
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      capturedPages.splice(idx, 1);
      updateUI();
    });

    wrapper.append(img, num, removeBtn);
    thumbnailsEl.appendChild(wrapper);
  });

  thumbnailsEl.scrollTop = thumbnailsEl.scrollHeight;
}

function flashButton(btn, text, resetClass) {
  const original = btn.innerHTML;
  btn.textContent = text;
  btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = original;
    btn.disabled = false;
  }, 1000);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}
