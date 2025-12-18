# Privacy Policy

**Helium Bangs Extension**

Last updated: December 2025

## Overview

Helium Bangs Extension is a browser extension that displays available Helium bang shortcuts for websites you visit. Your privacy is important to us, and this extension is designed to be privacy-respecting.

## Data Collection

**We do not collect any personal data.**

This extension:
- ❌ Does NOT collect personal information
- ❌ Does NOT track your browsing history
- ❌ Does NOT transmit any data about you
- ❌ Does NOT use analytics or tracking
- ❌ Does NOT store any data on external servers

## Data Storage

The extension stores the following data **locally on your device only**:

1. **Bangs cache** - A copy of the public bangs list (fetched from `services.helium.imput.net`) to improve performance
2. **Cache timestamp** - When the bangs list was last updated
3. **User preferences** - Your chosen cache refresh interval (daily/weekly/monthly)

This data never leaves your device and is stored using Chrome's built-in storage API.

## Network Requests

The extension makes **one type of network request**:

- **Bangs list fetch** - Periodically downloads the public bangs list from `https://services.helium.imput.net/bangs.json`

This is a publicly available JSON file containing search shortcuts. No personal information is sent with this request.

## Permissions

The extension requires these permissions:

| Permission | Why it's needed |
|------------|-----------------|
| `storage` | To cache the bangs list locally |
| `activeTab` | To detect the current website's domain |
| `tabs` | To update the icon when you switch tabs |
| `alarms` | To schedule periodic cache refreshes |

## Third-Party Services

The bangs data is sourced from [Helium Services](https://services.helium.imput.net/bangs.json), which is based on [Kagi's open-source bangs](https://github.com/kagisearch/bangs). We have no control over these services.

## Contact

If you have questions about this privacy policy, please open an issue on the [GitHub repository](https://github.com/k3b0/helium-bangs-extension).

## Changes

Any changes to this privacy policy will be reflected in this document with an updated date.

