# WellsFargo Quick Locators - Technical Architecture

## System Overview

The WellsFargo Quick Locators Extension is built using the Chrome DevTools API and operates as a distributed system with three main components communicating asynchronously via the Chrome message-passing API.

```
┌─────────────────────────────────────────────────────────────────┐
│                      CHROME BROWSER                              │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           CHROME DEVTOOLS WINDOW                          │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  Quick Locators Panel (panel.html + panel.js)     │  │  │
│  │  │  - User interface                                  │  │  │
│  │  │  - Locator display and copy functionality          │  │  │
│  │  │  - Status messages and element info               │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └────────────┬───────────────────────────────────┬──────────┘  │
│               │ chrome.runtime.sendMessage()     │             │
│               ▼                                   ▼             │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Inspected Page (Content Script: content-script.js)    │  │
│  │  - Element selection and highlighting                  │  │
│  │  - DOM traversal and CSS path generation               │  │
│  │  - Element data extraction                             │  │
│  │  - Attribute and text collection                       │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Details

### 1. Panel Component (panel.html + panel.js)

**Responsibility**: User interface and locator generation logic

#### Key Functions:

```javascript
displayLocators(element)
  Purpose: Displays element information and generated locators
  Input: Element data object from content script
  Output: Rendered HTML in locators container

generateLocators(element)
  Purpose: Generates multiple Playwright locators from element data
  Input: Element object with properties (id, classes, attributes, etc.)
  Output: Array of locator objects with type and locator string

copyToClipboard(text, button)
  Purpose: Copies text to clipboard and updates button state
  Input: Text string and button element
  Output: None (updates UI, uses Clipboard API)

showStatus(message, type)
  Purpose: Displays status messages to the user
  Input: Message string and type (info/success/error)
  Output: None (updates UI)
```

#### Event Listeners:

| Event                         | Handler               | Purpose                          |
| ----------------------------- | --------------------- | -------------------------------- |
| `click` on selector button    | Toggle selection mode | Enable/disable element selection |
| `click` on copy button        | `copyToClipboard()`   | Copy locator to clipboard        |
| `message` from content script | Display locators      | Process selected element data    |

#### Locator Generation Algorithm

The `generateLocators()` function implements a multi-strategy approach:

```
1. Extract basic element properties (tag, id, classes, text, attributes)
2. Generate locators in order of specificity:
   - ID locator (most specific)
   - Class locators (specific)
   - Tag locators (generic)
   - Attribute locators (medium specificity)
   - Text locators (content-based)
   - CSS path locators (hierarchical)
3. Return array of locators with type labels
```

#### State Management:

```javascript
selectedElement; // Currently selected element data
isSelecting; // Boolean flag for selection mode state
```

---

### 2. Content Script (content-script.js)

**Responsibility**: DOM interaction and element data extraction

#### Key Functions:

```javascript
startSelection()
  Purpose: Initializes element selection mode
  Actions:
  - Sets isSelecting flag to true
  - Attaches mouseover and click event listeners
  - Changes cursor to crosshair

stopSelection()
  Purpose: Stops element selection mode
  Actions:
  - Sets isSelecting flag to false
  - Removes event listeners
  - Restores cursor to default
  - Clears element highlighting

highlightElement(e)
  Purpose: Highlights element on mouseover
  Input: MouseEvent
  Output: Visual highlight (blue dashed outline)

selectElement(e)
  Purpose: Handles element selection
  Input: ClickEvent
  Output: Sends element data to panel via chrome.runtime.sendMessage()

extractElementData(element)
  Purpose: Extracts comprehensive element information
  Input: DOM element
  Output: Object with:
    - tagName
    - id
    - classes
    - text (innerText)
    - attributes (map of all attributes)
    - cssPath (generated path)

generateCSSPath(element)
  Purpose: Generates CSS path from root to element
  Input: DOM element
  Output: CSS path string (e.g., "body > div > button:nth-child(3)")
```

#### Event Flow:

```
User clicks "Select Element" button
     ↓
startSelection() called
     ↓
User moves cursor over page
     ↓
highlightElement() called on mouseover
     ↓
Element outlined with blue dashed border
     ↓
User clicks on element
     ↓
selectElement() called
     ↓
extractElementData() called
     ↓
chrome.runtime.sendMessage() sends data to panel
     ↓
stopSelection() called
     ↓
Selection mode deactivated
```

#### DOM Traversal

The `generateCSSPath()` function uses the following algorithm:

```
1. If element has ID, use it as quick identifier (#id)
2. Otherwise, traverse up the DOM tree:
   - For each ancestor:
     - If has ID, use it and stop
     - Otherwise, count position among siblings (nth-child)
     - Build path from root to element
3. Return complete CSS path
```

---

### 3. DevTools Page (devtools.html + devtools.js)

**Responsibility**: Panel registration and initialization

#### Key Functions:

```javascript
chrome.devtools.panels.create()
  Purpose: Register the Quick Locators panel with Chrome DevTools
  Parameters:
    - Title: "Quick Locators"
    - Icon: "icon.png" (placeholder)
    - Page: "panel.html"
    - Callback: Handles panel creation completion
```

---

## Message Flow Diagram

```
┌──────────────────┐          ┌──────────────────────┐
│   Panel (UI)     │          │  Content Script      │
└────────┬─────────┘          └──────────┬───────────┘
         │                               │
         │  "startSelection"             │
         ├──────────────────────────────>│
         │                               │
         │                        Enable selection
         │                        Attach listeners
         │
         │                   [User selects element]
         │                               │
         │  "elementSelected"            │
         │<──────────────────────────────┤
         │  + element data              │
         │                               │
    Display locators                │
    Generate locators               │
    Update UI                       │
         │
         │  "stopSelection"             │
         ├──────────────────────────────>│
         │                               │
         │                        Disable selection
         │                        Remove listeners
         │                               │
```

---

## Data Structures

### Element Data Object

```javascript
{
    tagName: String,           // HTML tag (e.g., "BUTTON", "INPUT")
    id: String,                // Element ID if present
    classes: String,           // Space-separated class names
    text: String,              // Element text content (trimmed)
    attributes: {              // All element attributes
        "data-test": "value",
        "type": "submit",
        ...
    },
    cssPath: String            // Generated CSS path
}
```

### Locator Object

```javascript
{
    type: String,              // Strategy name (e.g., "ID", "Class", "Text")
    locator: String            // Playwright locator code
}
```

---

## Chrome APIs Used

### DevTools APIs

| API                               | Purpose                | Usage                         |
| --------------------------------- | ---------------------- | ----------------------------- |
| `chrome.devtools.panels.create()` | Create extension panel | Register "Quick Locators" tab |
| `chrome.runtime.onMessage`        | Receive messages       | Listen for element selection  |
| `chrome.runtime.sendMessage()`    | Send messages          | Send selected element data    |
| `chrome.tabs.query()`             | Query tabs             | Find active tab               |
| `chrome.tabs.sendMessage()`       | Send to content script | Control element selection     |
| `chrome.tabs.executeScript()`     | Inject scripts         | Load content script if needed |

### Manifest Permissions

```json
{
  "permissions": [
    "activeTab", // Access current active tab
    "scripting" // Execute scripts in tabs
  ],
  "host_permissions": [
    "<all_urls>" // Access all websites
  ]
}
```

---

## Locator Generation Details

### ID Strategy

```javascript
// Input: element.id = "submit-btn"
// Output: page.locator('#submit-btn')
```

### Class Strategy

```javascript
// Input: element.classes = "btn btn-primary active"
// Output: page.locator('.btn.btn-primary.active')
```

### Tag Strategy

```javascript
// Input: element.tagName = "BUTTON"
// Output: page.locator('button')
```

### Attribute Strategy

```javascript
// Input: element.attributes = { "data-testid": "submit", "type": "submit" }
// Output:
//   page.locator('[data-testid="submit"]')
//   page.locator('[type="submit"]')
```

### Text Strategy

```javascript
// Input: element.text = "Click Here"
// Output: page.locator('text=Click Here')
```

### CSS Path Strategy

```javascript
// Input: element structure and position in DOM
// Output: page.locator('body > div.container > form > button:nth-child(2)')
```

---

## Error Handling

### Scenarios Handled

1. **Content Script Not Loaded**
   - Detection: `chrome.runtime.lastError` on message send
   - Recovery: Inject content script via `chrome.tabs.executeScript()`

2. **Element with No Identifying Characteristics**
   - Detection: Empty attributes and text
   - Response: Display message "Unable to generate locators for this element"

3. **Clipboard API Failure**
   - Detection: Promise rejection in `copyToClipboard()`
   - Response: Show error message and log to console

4. **Page Navigation During Selection**
   - Detection: Message send failure
   - Response: Gracefully handle error and disable selection mode

---

## Performance Considerations

### Optimizations

1. **Event Delegation**: Uses single listener for mouseover on document (capture phase)
2. **Minimal DOM Manipulation**: Only highlights/unhighlights one element at a time
3. **Lazy Content Script Injection**: Loads only when needed
4. **Efficient CSS Path Generation**: Stops traversal when ID is found
5. **String Concatenation**: Uses template literals for efficient string building

### Memory Usage

- **Content Script**: ~50KB (mostly Chrome API overhead)
- **Panel Script**: ~40KB
- **Stored Data**: Single element object (~1-2KB)

---

## Browser Compatibility

| Feature         | Chrome | Edge   | Opera  |
| --------------- | ------ | ------ | ------ |
| DevTools API    | ✅ 18+ | ✅ 79+ | ✅ 15+ |
| Clipboard API   | ✅ 63+ | ✅ 79+ | ✅ 50+ |
| Content Scripts | ✅ All | ✅ All | ✅ All |

---

## Security Considerations

1. **Content Security Policy**: Uses inline scripts (required for DevTools extensions)
2. **Message Validation**: Messages are type-checked before processing
3. **No External Dependencies**: Reduces attack surface
4. **No Sensitive Data**: Locators contain only public DOM information
5. **Same-Origin Policy**: Respects browser security boundaries

---

## Future Architecture Improvements

1. **Worker Thread**: Move locator generation to Web Worker
2. **Template System**: Create locator templates for different frameworks
3. **Validation Engine**: Verify locator uniqueness before display
4. **Caching**: Cache element data for quick access
5. **Analytics**: Optional telemetry for feature usage (privacy-first)

---

## Debugging Tips

### Enable Verbose Logging

Add this to `panel.js`:

```javascript
const DEBUG = true;

function log(message, data) {
  if (DEBUG) {
    console.log(`[Quick Locators] ${message}`, data || "");
  }
}
```

### View Content Script Execution

1. Open DevTools on the inspected page
2. Go to Console tab
3. Check messages from content script

### Inspect Message Passing

Add this to `content-script.js`:

```javascript
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("[Content Script] Received:", request);
  // ... rest of handler
});
```

---

## Testing Strategy

### Unit Tests (Future)

- Locator generation with various element types
- CSS path generation for nested elements
- Attribute extraction

### Integration Tests (Future)

- Element selection workflow
- Message passing between components
- Clipboard functionality

### Manual Testing Checklist

- [ ] Test on various websites and element types
- [ ] Test with hidden elements
- [ ] Test with iframe content (currently not supported)
- [ ] Test with shadow DOM elements (currently not supported)
- [ ] Test copy functionality multiple times
- [ ] Test selection cancel/deselect

---

## Maintenance Notes

- Keep Chrome API usage up-to-date with latest versions
- Monitor for breaking changes in Playwright locator syntax
- Regularly test with new Chrome versions
- Update dependencies if any are added in future versions
