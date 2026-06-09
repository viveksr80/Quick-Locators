# WellsFargo Quick Locators - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Load the Extension (1 minute)

1. Open **Chrome** and navigate to `chrome://extensions/`
2. Toggle **Developer Mode** (top-right corner)
3. Click **Load unpacked**
4. Select the `wells-fargo-quick-locators` folder
5. You should see the extension listed with ID and status

### Step 2: Open DevTools (1 minute)

1. Visit any website (e.g., www.example.com)
2. Press **F12** or right-click → **Inspect**
3. Look for the **Quick Locators** tab (appears after Elements tab)
4. Click to open the panel

### Step 3: Select Your First Element (2 minutes)

1. Click the blue **"Click to Select Element on Page"** button
2. The button turns green and says "Click to Deselect..."
3. Move your cursor over page elements
4. Elements show a **blue dashed outline** when hovered
5. **Click** the element you want to inspect

### Step 4: View and Copy Locators (1 minute)

1. View **element information** (tag, ID, classes, text)
2. See **6 different Playwright locator strategies**
3. Click **Copy** on any locator to copy to clipboard
4. Button shows "Copied!" confirmation

---

## 📖 Common Use Cases

### Use Case 1: Copy a Button's Locator

```
1. Click "Select Element"
2. Hover over button → see blue outline
3. Click button
4. Copy ID-based locator: page.locator('#submit-btn')
5. Use in your test: await page.locator('#submit-btn').click();
```

### Use Case 2: Find Locator for Dynamic Element

```
1. Select the element
2. If ID doesn't exist, try Class locator
3. If classes are dynamic, use Text locator
4. Example: page.locator('text=Submit')
```

### Use Case 3: Select Element with Data Attributes

```
1. Select element with [data-testid]
2. Look for Attribute strategy
3. Copy: page.locator('[data-testid="login-form"]')
4. Most reliable for test automation!
```

---

## 🎯 Best Practices

### ✅ DO:

- Use **ID-based locators** when available (most stable)
- Use **data-testid** attributes (designed for testing)
- Use **text locators** for buttons and links
- Try multiple strategies if one doesn't work

### ❌ DON'T:

- Rely on **class names** (often change with styling)
- Use **CSS paths** with nth-child (brittle)
- Select hidden or disabled elements
- Use text locators if text changes frequently

---

## 🔧 Troubleshooting

| Problem                         | Solution                                 |
| ------------------------------- | ---------------------------------------- |
| Can't find "Quick Locators" tab | Refresh DevTools (F12 → F12) or the page |
| Selection mode doesn't work     | Ensure you clicked the blue button       |
| Can't select element            | Try a different element or refresh page  |
| Copy doesn't work               | Check browser clipboard permissions      |
| Blue outline not showing        | Try hovering more slowly over elements   |

---

## 📝 Example Workflow

### Testing a Login Form

```javascript
// 1. Select the email input field
// 2. Copy: page.locator('[type="email"]')
const emailInput = page.locator('[type="email"]');

// 3. Select the password input
// 4. Copy: page.locator('[type="password"]')
const passwordInput = page.locator('[type="password"]');

// 5. Select the submit button
// 6. Copy: page.locator('text=Sign In')
const signInButton = page.locator("text=Sign In");

// 7. Write your test
await emailInput.fill("user@example.com");
await passwordInput.fill("password123");
await signInButton.click();
```

---

## 🎨 UI Overview

```
┌─────────────────────────────────────────┐
│  WellsFargo Quick Locators             │
├─────────────────────────────────────────┤
│  Instructions: Click button to select   │
│  an element, then view its locators.    │
├─────────────────────────────────────────┤
│  [Select Element on Page]  ← Click here │
├─────────────────────────────────────────┤
│  Tag: <button>                          │
│  ID: #submit-btn                        │
│  Classes: btn btn-primary               │
│  Text: Submit Form                      │
├─────────────────────────────────────────┤
│  Strategy 1: ID                         │
│  page.locator('#submit-btn')            │
│  [Copy]                                 │
├─────────────────────────────────────────┤
│  Strategy 2: Class                      │
│  page.locator('.btn.btn-primary')       │
│  [Copy]                                 │
└─────────────────────────────────────────┘
```

---

## 🚨 Tips & Tricks

### Tip 1: Find the Best Locator

The locators are listed in order of **specificity**:

1. **ID** - Most specific (best to use)
2. **Class** - Specific
3. **Tag** - Generic
4. **Attribute** - Medium specificity
5. **Text** - Content-based
6. **CSS Path** - Hierarchical (least reliable)

### Tip 2: Combine Strategies

If one locator doesn't work:

```javascript
// Try multiple strategies
const button = page.locator("text=Submit"); // If ID doesn't exist
const button = page.locator('[data-testid="submit"]'); // If data-testid exists
const button = page.locator(".btn-primary"); // If classes exist
```

### Tip 3: Test Your Locators

Before using in your test, verify in DevTools console:

```javascript
// Check how many elements match
page
  .locator("#submit-btn")
  .count()
  .then((count) => console.log(count));
// Should return 1 for unique identification
```

### Tip 4: Work with Playwright

```javascript
// Perfect for Playwright test files
import { test, expect } from "@playwright/test";

test("login form", async ({ page }) => {
  // Use locators from Quick Locators extension
  await page.locator('[type="email"]').fill("user@test.com");
  await page.locator('[type="password"]').fill("pass");
  await page.locator("text=Sign In").click();

  await expect(page).toHaveURL("/dashboard");
});
```

---

## 📚 Learn More

- **Architecture**: See [ARCHITECTURE.md](./ARCHITECTURE.md)
- **Full Documentation**: See [README.md](./README.md)
- **Roadmap**: See [ROADMAP.md](./ROADMAP.md)
- **Playwright Docs**: https://playwright.dev/docs/locators
- **Chrome DevTools API**: https://developer.chrome.com/docs/extensions/how-to/devtools/

---

## ❓ Frequently Asked Questions

**Q: Will this work on all websites?**  
A: Yes! It works on any website you can inspect in DevTools.

**Q: Can I use these locators in other frameworks like Cypress?**  
A: Currently only Playwright syntax. Future versions will support other frameworks.

**Q: Is my data safe?**  
A: Yes! The extension runs locally in your browser. No data is sent anywhere.

**Q: Can I modify generated locators?**  
A: You can copy any locator and manually modify it in your test file.

**Q: Does it work with iframes?**  
A: Not yet, but it's planned for v2.0.

---

## 🎓 Learning Resources

### For Beginners

1. Open any website
2. Open DevTools
3. Try selecting 5-10 different elements
4. Understand the 6 locator strategies
5. Practice in your test file

### For Advanced Users

1. Explore the [ARCHITECTURE.md](./ARCHITECTURE.md)
2. Understand Chrome DevTools API
3. Consider contributing to Phase 2 features
4. Join our community for discussions

---

## 🚀 Ready to Start?

1. ✅ Load the extension
2. ✅ Open DevTools
3. ✅ Click "Select Element"
4. ✅ Select an element
5. ✅ Copy a locator
6. ✅ Use in your test!

**Happy testing! 🎯**

---

**Questions or Issues?** Check [README.md](./README.md#troubleshooting) for more help.
