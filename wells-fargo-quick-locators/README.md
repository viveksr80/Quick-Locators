# WellsFargo - Quick Locators Extension

## Overview

The **WellsFargo Quick Locators Extension** is a Chrome DevTools extension designed to empower test automation engineers and developers to quickly extract and copy Playwright locators directly from inspected page elements. This tool integrates seamlessly into Chrome DevTools and provides multiple locator strategies to accommodate various testing scenarios.

---

## Features

✅ **Element Inspector Integration**: Appear as a new tab in Chrome DevTools  
✅ **One-Click Selection**: Easily select elements from the inspected page  
✅ **Multi-Strategy Locators**: Generate locators using multiple strategies (ID, Class, Tag, Attribute, Text, CSS Path)  
✅ **Copy to Clipboard**: One-click copy functionality for each locator  
✅ **Element Information Display**: View selected element's tag, ID, classes, and text content  
✅ **Lightweight & Fast**: Minimal overhead with pure JavaScript implementation  
✅ **Developer-Friendly UI**: Clean, intuitive interface with helpful status messages

---

## Project Structure

```
wells-fargo-quick-locators/
├── manifest.json           # Extension manifest (permissions, metadata)
├── devtools.html           # DevTools page HTML
├── devtools.js             # DevTools panel creation script
├── panel.html              # Main UI HTML
├── panel.js                # Main extension logic and locator generation
├── content-script.js       # Content script for DOM interaction
├── README.md               # This file
└── ARCHITECTURE.md         # Technical architecture documentation
```

---

## Installation

### For Development

1. **Clone or download** the extension files to a local directory
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** (toggle in the top-right corner)
4. **Click "Load unpacked"** and select the `wells-fargo-quick-locators` directory
5. **Navigate to any website** and open Chrome DevTools (F12)
6. **Look for the "Quick Locators" tab** in the DevTools panel

### For Production

Once packaged, the extension can be distributed through the Chrome Web Store or as a `.crx` file.

---

## Usage

### Basic Workflow

1. **Open Chrome DevTools** by pressing `F12` or right-clicking on the page and selecting "Inspect"
2. **Click the "Quick Locators" tab** in the DevTools panel
3. **Click the "Click to Select Element on Page" button**
4. **Move your cursor over elements** on the page to highlight them with a blue dashed outline
5. **Click the element** you want to inspect
6. **View generated locators** in the panel with multiple strategies
7. **Click "Copy"** on any locator to copy it to your clipboard

### Example Output

When you select an element, you'll see locators like:

```javascript
// Strategy 1: ID
page.locator("#submit-btn");

// Strategy 2: Class
page.locator(".btn.btn-primary");

// Strategy 3: Tag
page.locator("button");

// Strategy 4: Attribute
page.locator('[type="submit"]');

// Strategy 5: Text
page.locator("text=Submit");

// Strategy 6: CSS Path
page.locator("body > div > button:nth-child(3)");
```

---

## How It Works

### Architecture Overview

The extension uses a **three-layer communication model**:

1. **DevTools Panel** (`panel.html` + `panel.js`)
   - User interface for element selection and locator display
   - Communicates with the content script via `chrome.runtime.sendMessage()`
   - Manages the UI state and displays results

2. **Content Script** (`content-script.js`)
   - Runs in the context of the inspected page
   - Handles element highlighting and selection
   - Extracts element data (tag, attributes, text, etc.)
   - Generates CSS paths for elements

3. **DevTools Page** (`devtools.html` + `devtools.js`)
   - Creates the DevTools panel entry point
   - Minimal functionality - just initializes the panel

### Locator Generation Strategies

The extension generates locators using six different strategies, prioritized by specificity:

| Strategy      | Example                               | Best For                             |
| ------------- | ------------------------------------- | ------------------------------------ |
| **ID**        | `page.locator('#element-id')`         | Unique identification, most reliable |
| **Class**     | `page.locator('.btn.primary')`        | Multiple related elements            |
| **Tag**       | `page.locator('button')`              | Generic selection                    |
| **Attribute** | `page.locator('[data-test="value"]')` | Data attributes, flexible matching   |
| **Text**      | `page.locator('text=Click Me')`       | Text-based selection                 |
| **CSS Path**  | `page.locator('body > div > button')` | Hierarchical structure               |

---

## APIs Used

### Chrome DevTools APIs

- **`chrome.devtools.panels.create()`**: Creates a new panel in DevTools
- **`chrome.runtime.onMessage.addListener()`**: Listens for messages from content scripts
- **`chrome.runtime.sendMessage()`**: Sends messages to content scripts
- **`chrome.tabs.query()`**: Queries for active tabs
- **`chrome.tabs.sendMessage()`**: Sends messages to content scripts in specific tabs

### DOM APIs

- **`document.addEventListener()`**: Attaches event listeners for element selection
- **`element.style`**: Modifies element styles for highlighting
- **`element.attributes`**: Accesses element attributes
- **`document.body.style.cursor`**: Changes cursor appearance

### Clipboard API

- **`navigator.clipboard.writeText()`**: Copies text to clipboard

---

## Configuration

Currently, the extension has no configurable options. Future versions may include:

- Custom locator strategies
- Preferred strategy selection
- Export formats (Cypress, Selenium, etc.)
- Color theme customization

---

## Troubleshooting

### Issue: "Cannot read or change site's data" message appears

**Solution**:

This is a permissions issue. Please follow the fix guide:

1. **See [PERMISSIONS_FIX.md](./PERMISSIONS_FIX.md)** for detailed step-by-step instructions
2. Quick fix: Remove extension → reload → reinstall
3. If still having issues, check browser console for error messages

### Issue: "Quick Locators" tab doesn't appear in DevTools

**Solution**:

- Ensure the extension is properly loaded at `chrome://extensions/`
- Refresh the inspected page (F5)
- Close and reopen DevTools completely (F12 → F12)
- Check if you see "Cannot read or change site's data" message (see fix above)

### Issue: Cannot select elements on the page

**Solution**:

- Ensure you clicked "Click to Select Element on Page" button
- The button should be highlighted in green when selection mode is active
- Try clicking on a different element
- Some websites restrict extension access (try a different site)

### Issue: Locators are not generating

**Solution**:

- Some elements may not have enough identifying characteristics
- Try selecting a parent element instead
- Check the browser console (DevTools → Console tab) for error messages
- Ensure element is not hidden or inside an iframe

### Issue: Copy to clipboard doesn't work

**Solution**:

- Ensure your browser has granted clipboard permissions
- Try using a different element
- Check browser console for errors
- Try copying a different locator strategy

---

## Development Roadmap

### Phase 1: Core Features (Current - v1.0)

- ✅ Element selection and highlighting
- ✅ Multi-strategy locator generation
- ✅ Copy to clipboard functionality
- ✅ DevTools panel integration

### Phase 2: Enhanced Locators (v1.1)

- [ ] User-defined locator strategies
- [ ] Playwright-specific optimizations (text-based selectors, role-based selectors)
- [ ] XPath support
- [ ] Accessibility locators (ARIA labels, roles)

### Phase 3: Framework Support (v1.2)

- [ ] Cypress locator format
- [ ] Selenium locator format
- [ ] Protractor support
- [ ] WebDriver.io support

### Phase 4: Advanced Features (v2.0)

- [ ] Locator validation (test if locator uniquely identifies element)
- [ ] Shadow DOM support
- [ ] Iframe support
- [ ] Element recording (record a sequence of actions)
- [ ] Export to code snippets
- [ ] Locator history and favorites

### Phase 5: Settings & Customization (v2.0+)

- [ ] User preferences panel
- [ ] Custom CSS/attribute filtering
- [ ] Theme customization
- [ ] Default framework selection

---

## Contributing

Contributions are welcome! To contribute:

1. Fork the project
2. Create a feature branch (`git checkout -b feature/YourFeature`)
3. Commit your changes (`git commit -am 'Add YourFeature'`)
4. Push to the branch (`git push origin feature/YourFeature`)
5. Open a Pull Request

### Development Guidelines

- Follow existing code style and conventions
- Test thoroughly before submitting PRs
- Include meaningful commit messages
- Document new features in this README

---

## Support

For issues, feature requests, or questions:

- **Report Issues**: [GitHub Issues](https://github.com/yourrepo/issues)
- **Documentation**: See ARCHITECTURE.md for technical details
- **Contact**: [Support Email]

---

## License

This extension is provided as-is for development and testing purposes.

---

## Version History

### v1.0 (Current Release)

- Initial release
- Core element selection and locator generation
- Multi-strategy locator support
- DevTools integration
- Copy to clipboard functionality

---

## Acknowledgments

Built with simplicity and developer experience in mind. Special thanks to the Playwright and Chrome DevTools communities for inspiration and guidance.

---

**Happy Testing! 🎯**
