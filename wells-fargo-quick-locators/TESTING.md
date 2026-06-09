# WellsFargo Quick Locators - Complete Testing Guide

## 📋 Overview

This guide provides comprehensive testing procedures for the WellsFargo Quick Locators extension covering setup, functionality, UI/UX, edge cases, and performance.

---

## ✅ Pre-Testing Checklist

- [ ] Chrome browser (version 18+) installed
- [ ] Extension files in `wells-fargo-quick-locators` folder
- [ ] Access to various test websites
- [ ] Browser DevTools knowledge
- [ ] Text editor for clipboard verification
- [ ] 2-3 hours for complete testing

---

## 🔧 Phase 1: Installation & Setup Testing

### Test 1.1: Extension Installation

**Steps:**

1. Open Chrome and navigate to `chrome://extensions/`
2. Toggle "Developer Mode" (top-right corner)
3. Click "Load unpacked"
4. Select the `wells-fargo-quick-locators` folder
5. Verify extension appears in the list with:
   - Name: "WellsFargo - Quick Locators"
   - Version: "1.0"
   - Status: "Enabled"

**Expected Result:** ✅ Extension loads without errors

**Pass Criteria:**

- [ ] Extension listed with correct name
- [ ] Version shows as 1.0
- [ ] No red error messages
- [ ] Extension can be toggled on/off

---

### Test 1.2: DevTools Integration

**Steps:**

1. Visit any website (e.g., https://example.com)
2. Press **F12** to open DevTools
3. Look for tabs: Elements, Console, Sources, etc.
4. Search for "Quick Locators" tab

**Expected Result:** ✅ "Quick Locators" tab appears in DevTools

**Pass Criteria:**

- [ ] Tab visible in DevTools panel
- [ ] Tab clickable and opens
- [ ] No console errors when opening
- [ ] UI loads properly with all buttons

---

### Test 1.3: UI Layout Verification

**Steps:**

1. Open Quick Locators tab in DevTools
2. Check for all elements:
   - Title: "🎯 WellsFargo Quick Locators"
   - Instructions section
   - "Click to Select Element on Page" button
   - Locators container (empty initially)

**Expected Result:** ✅ All UI elements present and styled correctly

**Pass Criteria:**

- [ ] Title visible and centered
- [ ] Instructions clearly displayed
- [ ] Button visible with correct styling
- [ ] Professional appearance (colors, fonts, spacing)
- [ ] Dark mode compatible

---

## 🎯 Phase 2: Core Functionality Testing

### Test 2.1: Element Selection Mode - Activation

**Steps:**

1. Open Quick Locators tab
2. Click "Click to Select Element on Page" button
3. Observe the button appearance
4. Hover over page elements

**Expected Result:** ✅ Selection mode activates correctly

**Pass Criteria:**

- [ ] Button turns green
- [ ] Button text changes to "Click to Deselect"
- [ ] Status message appears: "Move your cursor over the page..."
- [ ] Page cursor changes to crosshair
- [ ] Elements show blue dashed outline on hover

---

### Test 2.2: Element Selection - Click

**Steps:**

1. Activate selection mode (Test 2.1)
2. Hover over a prominent element (button, input, heading)
3. Click on the element
4. Observe results

**Expected Result:** ✅ Element selected and locators generated

**Pass Criteria:**

- [ ] Selection mode deactivates after click
- [ ] Button returns to blue state
- [ ] Element information displayed
- [ ] Locators appear immediately
- [ ] No JavaScript errors in console

---

### Test 2.3: Locator Strategy 1 - ID-Based

**Steps:**

1. Find element with an ID (use browser DevTools Elements tab to verify)
2. Use Quick Locators to select it
3. Look for "Strategy 1: ID" locator
4. Verify format

**Expected Result:** ✅ ID locator generated correctly

**Pass Criteria:**

- [ ] Locator format: `page.locator('#element-id')`
- [ ] ID correctly extracted from element
- [ ] Copy button works
- [ ] Pasted text matches displayed locator

**Example:**

```
Element: <button id="submit-btn">Submit</button>
Expected Locator: page.locator('#submit-btn')
```

---

### Test 2.4: Locator Strategy 2 - Class-Based

**Steps:**

1. Select element with classes (e.g., `<button class="btn primary">`)
2. Look for "Strategy 2: Class" locator
3. Verify format and completeness

**Expected Result:** ✅ Class locator generated with all classes

**Pass Criteria:**

- [ ] All classes included (format: `.class1.class2`)
- [ ] Format: `page.locator('.class1.class2')`
- [ ] Multiple classes combined with dots
- [ ] No extra spaces

**Example:**

```
Element: <button class="btn btn-primary active">
Expected: page.locator('.btn.btn-primary.active')
```

---

### Test 2.5: Locator Strategy 3 - Tag-Based

**Steps:**

1. Select any element
2. Look for "Strategy 3: Tag" locator
3. Verify tag name format

**Expected Result:** ✅ Tag locator generated in lowercase

**Pass Criteria:**

- [ ] Format: `page.locator('button')` (lowercase)
- [ ] Tag name is lowercase
- [ ] Works for all tag types (button, input, div, etc.)

---

### Test 2.6: Locator Strategy 4 - Attribute-Based

**Steps:**

1. Select element with data attributes (e.g., `<input data-testid="email">`)
2. Look for "Strategy 4: Attribute" locators
3. Verify all attributes are covered

**Expected Result:** ✅ Attribute locators generated for each attribute

**Pass Criteria:**

- [ ] Format: `page.locator('[attribute="value"]')`
- [ ] Multiple attributes create multiple locators
- [ ] Special attributes (data-_, aria-_) included
- [ ] No ID/class attributes (separate strategies)

**Example:**

```
Element: <input data-testid="email" type="text">
Expected Locators:
  - page.locator('[data-testid="email"]')
  - page.locator('[type="text"]')
```

---

### Test 2.7: Locator Strategy 5 - Text-Based

**Steps:**

1. Select element with readable text (button, link, heading)
2. Look for "Strategy 5: Text" locator
3. Verify text content is captured

**Expected Result:** ✅ Text locator generated from element text

**Pass Criteria:**

- [ ] Format: `page.locator('text=Element Text')`
- [ ] Text trimmed (no extra spaces)
- [ ] First 100 characters captured
- [ ] Works with buttons, links, headings
- [ ] Handles HTML entities correctly

**Example:**

```
Element: <button>Submit Form</button>
Expected: page.locator('text=Submit Form')
```

---

### Test 2.8: Locator Strategy 6 - CSS Path

**Steps:**

1. Select any element (especially nested ones)
2. Look for "Strategy 6: CSS Path" locator
3. Verify path structure

**Expected Result:** ✅ Complete CSS path generated from root

**Pass Criteria:**

- [ ] Format: `page.locator('body > div > button')`
- [ ] Path starts from root (body or html)
- [ ] Includes nth-child for proper identification
- [ ] Handles nested structures correctly
- [ ] Uses proper CSS selector syntax

---

## 📋 Phase 3: Element Information Display Testing

### Test 3.1: Element Info - All Fields

**Steps:**

1. Select a button with: ID, multiple classes, and text
2. Check element information section

**Expected Result:** ✅ All applicable fields displayed

**Pass Criteria:**

- [ ] Tag name shown (e.g., `<button>`)
- [ ] ID displayed if present (e.g., `#submit-btn`)
- [ ] Classes listed if present
- [ ] Text content shown (truncated to 50 chars)
- [ ] Clean, readable formatting

**Example:**

```
Tag: <button>
ID: #submit-btn
Classes: btn btn-primary
Text: Submit Form
```

---

### Test 3.2: Element Info - Minimal Element

**Steps:**

1. Select bare element without ID/classes (e.g., `<p>Text</p>`)
2. Check information display

**Expected Result:** ✅ Available info displayed, missing fields omitted

**Pass Criteria:**

- [ ] Tag displayed
- [ ] ID field hidden/empty
- [ ] Classes field hidden/empty
- [ ] Text displayed
- [ ] No broken layout

---

## 🖱️ Phase 4: Copy to Clipboard Testing

### Test 4.1: Copy Single Locator

**Steps:**

1. Select an element
2. Click "Copy" on first locator
3. Open a text editor
4. Paste (Ctrl+V or Cmd+V)
5. Verify pasted text

**Expected Result:** ✅ Exact locator copied to clipboard

**Pass Criteria:**

- [ ] Button shows "Copied!" confirmation
- [ ] Pasted text matches displayed locator exactly
- [ ] No extra spaces or characters
- [ ] Confirmation lasts 2 seconds
- [ ] Button returns to "Copy"

---

### Test 4.2: Copy Multiple Locators

**Steps:**

1. Select an element with multiple locators
2. Copy each locator one by one
3. Paste and verify each

**Expected Result:** ✅ Each locator copied individually and correctly

**Pass Criteria:**

- [ ] Each copy works independently
- [ ] All locators paste correctly
- [ ] No cross-contamination between copies
- [ ] Confirmation appears each time

---

### Test 4.3: Copy Locator with Special Characters

**Steps:**

1. Find element with special characters in attributes/text
2. Copy locator containing them
3. Verify special characters handled correctly

**Expected Result:** ✅ Special characters preserved or escaped

**Pass Criteria:**

- [ ] Quotes handled correctly
- [ ] Ampersands preserved
- [ ] Unicode characters handled
- [ ] Pasted text usable in code

---

## 🔄 Phase 5: Selection Mode Toggle Testing

### Test 5.1: Activate/Deactivate Selection

**Steps:**

1. Click selection button (activates)
2. Click button again (deactivates)
3. Try clicking element - should not select

**Expected Result:** ✅ Selection mode toggles correctly

**Pass Criteria:**

- [ ] Button states change properly
- [ ] Outline removed when deactivated
- [ ] Elements not selectable when disabled
- [ ] Cursor returns to normal

---

### Test 5.2: Escape Selection Without Clicking

**Steps:**

1. Activate selection mode
2. Click button to deactivate
3. Verify no element selected

**Expected Result:** ✅ Selection cancelled cleanly

**Pass Criteria:**

- [ ] Previous selection cleared
- [ ] UI reset to initial state
- [ ] No stray outlines on page
- [ ] Ready for next selection

---

## 🌐 Phase 6: Testing on Different Websites

### Test 6.1: Simple Website (example.com)

**Steps:**

1. Navigate to https://example.com
2. Select: heading, paragraph, link, image
3. Generate locators for each

**Expected Result:** ✅ All elements generate valid locators

**Pass Criteria:**

- [ ] Each element selectable
- [ ] Locators generated for all
- [ ] Copy works for all

---

### Test 6.2: Complex Website (Gmail, Twitter, etc.)

**Steps:**

1. Navigate to complex site (Gmail, Twitter, Netflix, etc.)
2. Select: buttons, input fields, navigation items
3. Test selection mode with dynamic content

**Expected Result:** ✅ Works on modern single-page applications

**Pass Criteria:**

- [ ] Can select elements in SPAs
- [ ] Locators generated for dynamic elements
- [ ] No infinite loops or freezes
- [ ] Handles hidden/visible elements correctly

---

### Test 6.3: Form Elements

**Steps:**

1. Navigate to website with form
2. Select: input fields, radio buttons, checkboxes, select boxes
3. Generate locators

**Expected Result:** ✅ All form elements selectable

**Pass Criteria:**

- [ ] Input fields: type, name, id captured
- [ ] Radio buttons: value captured
- [ ] Checkboxes: name/id captured
- [ ] Select boxes: id/name captured

---

## ⚠️ Phase 7: Edge Cases & Error Handling

### Test 7.1: Hidden Elements

**Steps:**

1. Find hidden element (e.g., modal dialog, display:none)
2. Try to select using DevTools Inspector
3. Use Quick Locators on it

**Expected Result:** ✅ Generates locators even if not visible

**Pass Criteria:**

- [ ] Locators generated for hidden elements
- [ ] No errors in console
- [ ] User warned if appropriate

---

### Test 7.2: Disabled Elements

**Steps:**

1. Find disabled form input or button
2. Select it with Quick Locators

**Expected Result:** ✅ Generates locators for disabled elements

**Pass Criteria:**

- [ ] Locators generated
- [ ] Disabled state captured in attributes
- [ ] No errors

---

### Test 7.3: Dynamic/Changing Content

**Steps:**

1. Open website with dynamic content
2. Select element
3. Change page content (scroll, expand, collapse)
4. Try selecting same element again

**Expected Result:** ✅ Handles dynamic content correctly

**Pass Criteria:**

- [ ] Can select before and after content changes
- [ ] Locators still valid
- [ ] No stale reference errors

---

### Test 7.4: Elements with No Identifying Characteristics

**Steps:**

1. Find element with no ID, classes, unique attributes, or text
2. Select it

**Expected Result:** ✅ CSS Path locator provided as fallback

**Pass Criteria:**

- [ ] At least CSS Path locator generated
- [ ] Message says "Unable to generate optimal locators"
- [ ] Still provides usable locator

---

### Test 7.5: Very Long Text Content

**Steps:**

1. Select element with very long text (>100 chars)
2. Check text locator

**Expected Result:** ✅ Text truncated appropriately

**Pass Criteria:**

- [ ] Text truncated to ~100 characters
- [ ] "..." added to indicate truncation
- [ ] Locator still valid with partial text

---

## 🔍 Phase 8: UI/UX Testing

### Test 8.1: Status Messages

**Steps:**

1. Activate selection mode - check "info" message
2. Select element - check "success" message
3. Try invalid action - check for appropriate feedback

**Expected Result:** ✅ Status messages display correctly

**Pass Criteria:**

- [ ] Info message: blue background
- [ ] Success message: green background
- [ ] Error message: red background
- [ ] Messages auto-clear after action
- [ ] Text clear and helpful

---

### Test 8.2: Button States

**Steps:**

1. Observe "Select Element" button in different states:
   - Initial (blue, "Click to Select...")
   - Active (green, "Click to Deselect...")
   - Hover states

**Expected Result:** ✅ Clear visual feedback for all states

**Pass Criteria:**

- [ ] Initial state clear
- [ ] Active state obvious
- [ ] Hover effects visible
- [ ] Disabled state clear (if applicable)

---

### Test 8.3: Copy Button Feedback

**Steps:**

1. Copy a locator
2. Observe button state change
3. Wait for reset

**Expected Result:** ✅ Clear feedback that copy succeeded

**Pass Criteria:**

- [ ] Button changes to "Copied!" immediately
- [ ] Green color indicates success
- [ ] Reverts to "Copy" after 2 seconds
- [ ] Multiple rapid copies work

---

### Test 8.4: Responsive Layout

**Steps:**

1. Resize DevTools window (make narrower/wider)
2. Check UI adapts
3. Verify readability at different sizes

**Expected Result:** ✅ UI remains usable at all sizes

**Pass Criteria:**

- [ ] Text readable
- [ ] Buttons clickable
- [ ] No overlapping elements
- [ ] Scrolling available if needed

---

## ⚡ Phase 9: Performance Testing

### Test 9.1: Selection Speed

**Steps:**

1. Select element with complex DOM
2. Measure time to display locators
3. Should be instant

**Expected Result:** ✅ Locators appear immediately (< 500ms)

**Pass Criteria:**

- [ ] No noticeable delay
- [ ] Smooth UI
- [ ] No freezing

---

### Test 9.2: Memory Usage

**Steps:**

1. Open browser DevTools (F12)
2. Go to Performance tab
3. Record while selecting multiple elements
4. Check memory growth

**Expected Result:** ✅ Minimal memory overhead

**Pass Criteria:**

- [ ] Memory doesn't continuously grow
- [ ] No memory leaks detected
- [ ] Garbage collection working

---

### Test 9.3: Page Performance Impact

**Steps:**

1. Open website
2. Record performance metrics
3. Use Quick Locators to select many elements
4. Compare metrics

**Expected Result:** ✅ No noticeable performance impact

**Pass Criteria:**

- [ ] Page remains responsive
- [ ] No frame rate drops
- [ ] No lag when selecting

---

## 🌍 Phase 10: Browser Compatibility Testing

### Test 10.1: Chrome (Latest)

**Steps:**

1. Test on latest Chrome version
2. Run through all tests

**Expected Result:** ✅ Full compatibility

---

### Test 10.2: Chrome (Previous Version)

**Steps:**

1. Test on Chrome version n-1
2. Verify basic functionality

**Expected Result:** ✅ Works on previous version

---

### Test 10.3: Edge Browser

**Steps:**

1. Load extension in Edge
2. Test core functionality

**Expected Result:** ✅ Works in Chromium-based Edge

---

## 📝 Bug Report Template

```markdown
## Bug Report

**Title**: [Brief description]

**Severity**:

- [ ] Critical (Extension broken)
- [ ] High (Major feature broken)
- [ ] Medium (Feature partially broken)
- [ ] Low (Minor issue)

**Steps to Reproduce**:

1.
2.
3.

**Expected Result**:

**Actual Result**:

**Screenshots/Recordings**: [if applicable]

**Browser**: Chrome/Edge/Opera
**Browser Version**:
**OS**: Windows/Mac/Linux

**Console Errors**:
```

---

## ✅ Final Validation Checklist

- [ ] Installation works
- [ ] DevTools integration works
- [ ] All 6 locator strategies generate correctly
- [ ] Copy to clipboard works
- [ ] UI is responsive and accessible
- [ ] No console errors
- [ ] Works on multiple websites
- [ ] Edge cases handled
- [ ] Performance acceptable
- [ ] Documentation accurate

---

## 🎯 Sign-Off

**Tested By**: ******\_\_\_\_******  
**Date**: ******\_\_\_\_******  
**Overall Status**: ✅ PASS / ⚠️ ISSUES FOUND

**Notes**:

---

## 📞 Questions?

Refer to [README.md](README.md) or [ARCHITECTURE.md](ARCHITECTURE.md) for more information.

**Happy Testing! 🎯**
