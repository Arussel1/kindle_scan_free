# 📖 Kindle Page Capture to PDF

A Chrome extension that captures visible pages from **Kindle Cloud Reader** as screenshots and assembles them into a downloadable PDF.

> **⚠️ For personal educational and accessibility use only.** Please read the [DISCLAIMER](DISCLAIMER.md) before use.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📸 **Manual Capture** | Capture the current visible page with one click |
| 🤖 **Auto Capture** | Automatically turn pages and capture an entire book |
| ⏱️ **Configurable Delay** | Set the wait time between page turns (1–30 seconds) |
| 📄 **PDF Download** | Assemble all captures into a single PDF file |
| 🖼️ **Thumbnail Preview** | See captured pages as thumbnails, remove individual pages |
| ⏹️ **Stop Anytime** | Stop mid-capture and keep what you have |
| 🌍 **Multi-Region** | Works on all Amazon regional Kindle Cloud Reader domains |

## 🌍 Supported Amazon Regions

| Region | Domain |
|--------|--------|
| 🇺🇸 United States | `read.amazon.com` |
| 🇨🇦 Canada | `read.amazon.ca` |
| 🇬🇧 United Kingdom | `read.amazon.co.uk` |
| 🇩🇪 Germany | `read.amazon.de` |
| 🇫🇷 France | `read.amazon.fr` |
| 🇮🇹 Italy | `read.amazon.it` |
| 🇪🇸 Spain | `read.amazon.es` |
| 🇯🇵 Japan | `read.amazon.co.jp` |
| 🇮🇳 India | `read.amazon.in` |
| 🇧🇷 Brazil | `read.amazon.com.br` |
| 🇦🇺 Australia | `read.amazon.com.au` |
| 🇲🇽 Mexico | `read.amazon.com.mx` |
| 🇳🇱 Netherlands | `read.amazon.nl` |
| 🇸🇬 Singapore | `read.amazon.sg` |
| 🇹🇷 Turkey | `read.amazon.com.tr` |
| 🇦🇪 UAE | `read.amazon.ae` |
| 🇸🇦 Saudi Arabia | `read.amazon.sa` |
| 🇵🇱 Poland | `read.amazon.pl` |
| 🇸🇪 Sweden | `read.amazon.se` |
| 🇪🇬 Egypt | `read.amazon.eg` |

## 📦 Installation

### From Source (Developer Mode)

1. **Clone or download** this repository
   ```bash
   git clone https://github.com/your-username/kindle_scan_free.git
   ```
2. Open **Chrome** and navigate to `chrome://extensions`
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked**
5. Select the `kindle_scan_free` folder
6. The extension icon will appear in your toolbar

## 🚀 Usage

### Manual Capture

1. Go to [read.amazon.com](https://read.amazon.com) (or your regional domain) and open a book
2. **Recommended:** Enter full-screen / reader mode for best quality
3. Click the extension icon in your toolbar
4. Click **Capture Page** to screenshot the current page
5. Navigate to the next page manually, then capture again
6. When done, click **Download PDF**

### Auto Capture (Full Book)

1. Open a book and navigate to the **first page** you want to capture
2. Click the extension icon
3. In the **Auto Capture** section:
   - Enter the **total number of pages** to capture
   - Set the **delay** between page turns (default: 3 seconds — increase for image-heavy books)
4. Click **Start Auto Capture**
5. The extension will automatically:
   - Screenshot the current page
   - Turn to the next page (via keyboard simulation)
   - Wait for the page to render
   - Repeat until complete
6. Click **Stop** at any time to halt the process
7. Click **Download PDF** to save your captures

### Tips

- **Increase delay** to 4–5 seconds for image-heavy or slow-loading books
- **Full-screen mode** gives the highest quality captures
- **Remove bad pages** by hovering over a thumbnail and clicking the × button
- The extension **keeps captures in memory** — if you close the popup, captures are lost. Download before closing.

## 🏗️ Project Structure

```
kindle_scan_free/
├── manifest.json          # Chrome extension manifest (Manifest V3)
├── popup.html             # Extension popup UI
├── popup.css              # Popup styling (dark theme)
├── popup.js               # Capture logic + PDF generation
├── background.js          # Service worker
├── content.js             # Page-turning + status badge (injected into Kindle)
├── content.css            # Badge styling
├── lib/
│   └── jspdf.umd.min.js  # jsPDF library (MIT License)
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── LICENSE                # MIT License
├── DISCLAIMER.md          # Legal disclaimer
└── README.md              # This file
```

## 🔧 How It Works

1. **Screenshot capture**: Uses `chrome.tabs.captureVisibleTab()` to take a PNG screenshot of the active browser tab. This is the same as pressing Print Screen — no DRM is bypassed.
2. **Page turning**: The content script simulates a Right Arrow keypress, which is how Kindle Cloud Reader navigates between pages. Falls back to clicking the next-page tap zone.
3. **PDF assembly**: [jsPDF](https://github.com/parallax/jsPDF) assembles all screenshot images into a multi-page PDF, sized to match the original aspect ratio.
4. **Download**: `chrome.downloads.download()` triggers the browser's save dialog.

## ⚖️ Legal

### Can I Distribute This Extension?

**Yes — the extension code itself is MIT licensed** and can be freely distributed, modified, and shared. However:

- The extension is a **tool**. Like a camera or a screenshot button, the tool itself is legal.
- **How it is used** determines legality. Capturing copyrighted material for distribution or commercial purposes is illegal in most jurisdictions.
- You **cannot distribute captured content** (the PDFs of books) — that would be copyright infringement.
- Amazon **may** consider use of this tool a violation of their Terms of Service, which could result in account action.

### Summary

| What | Legal? |
|------|--------|
| Distributing this extension's source code | ✅ Yes (MIT License) |
| Using it for personal study notes | ✅ Generally yes (fair use) |
| Using it for accessibility purposes | ✅ Generally yes |
| Sharing captured PDFs of copyrighted books | ❌ No (copyright infringement) |
| Selling captured content | ❌ No (copyright infringement) |
| Uploading captured books to the internet | ❌ No (copyright infringement) |

> **Read the full [DISCLAIMER](DISCLAIMER.md) for detailed legal information.**

## 📝 Third-Party Licenses

| Library | License | Usage |
|---------|---------|-------|
| [jsPDF](https://github.com/parallax/jsPDF) | MIT | PDF generation |

## 🤝 Contributing

Contributions are welcome! Please ensure any contributions comply with the project's educational and accessibility focus.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Commit your changes (`git commit -m 'Add my feature'`)
4. Push to the branch (`git push origin feature/my-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
