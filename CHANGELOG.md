# Changelog

All notable changes to !detect will be documented in this file.

## [1.1.0] - 2024-12-18

### Added
- Bang categorization: bangs now separated into "Direct" and "Related" sections
  - **Direct**: Generic site-wide searches that match the current domain
  - **Related**: Scoped searches (repo-specific, user-specific, or via search proxies)

### Fixed
- Bangs using Google as a proxy (via `sitesearch=` or `cx=` parameters) correctly appear under "Related" instead of "Direct"

## [1.0.0] - 2024-12-18

### Added
- Initial release
- Detects available Helium bang shortcuts for the current website
- Dynamic icon: blue when bangs available, grey when none
- Badge showing count of available bangs
- Popup displaying Direct and Related bangs separately
- Configurable cache refresh interval (daily/weekly/monthly)
- Manual cache refresh option in settings

