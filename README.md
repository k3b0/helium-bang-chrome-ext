# !detect

A Chrome extension that shows available [Helium](https://helium.computer) bang shortcuts for the current website.

![Icon](images/icon-active-128.png)

## What are Bangs?

Bangs are search shortcuts used in Helium Browser. For example, typing `!gh react` searches GitHub directly for "react". There are over 10,000 bangs available.

## Features

- **Badge indicator** - Shows the number of available bangs for the current site
- **Color-coded icon** - Blue when bangs are available, grey when not
- **Click to view** - See all available bang shortcuts with their triggers
- **Cached data** - Bangs list is cached locally for fast performance
- **Configurable refresh** - Choose daily, weekly, or monthly cache refresh

## Installation

### Chrome Web Store (Recommended)
[Install from Chrome Web Store](https://chrome.google.com/webstore/detail/helium-bangs/YOUR_EXTENSION_ID) *(link coming soon)*

### Manual Installation (Developer)
1. Clone or download this repository
2. Open `chrome://extensions` in Chrome/Helium
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select the extension folder

## Usage

1. Visit any website
2. Look at the extension icon:
   - **Blue with number** = Bangs available (number shows count)
   - **Grey** = No bangs for this site
3. Click the icon to see available bangs and their triggers

## Settings

Click the extension icon → Settings (or right-click → Options) to:
- Change cache refresh interval (daily/weekly/monthly)
- Manually refresh the bangs list

## Data Source

Bang shortcuts are sourced from [Helium Services](https://services.helium.imput.net/bangs.json), which is based on [Kagi's open-source bangs](https://github.com/kagisearch/bangs).

## Privacy

This extension does not collect any personal data. See [PRIVACY.md](PRIVACY.md) for details.

## License

MIT License - see [LICENSE](LICENSE) file.

## Author

Built by [k3b0](https://github.com/k3b0)

☕ [Buy me a coffee](https://buymeacoffee.com/k3b0)

