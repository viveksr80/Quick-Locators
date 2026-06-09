# WellsFargo Quick Locators - Permissions Fix Guide

## ❌ Problem: "Cannot read or change site's data"

If you see this message when trying to use the extension, it's a permissions issue. This guide will help you resolve it.

---

## ✅ Quick Fix (3 Steps)

### Step 1: Remove and Reload the Extension

1. Open Chrome and go to `chrome://extensions/`
2. Find "WellsFargo - Quick Locators"
3. Click **"Remove"** button
4. Confirm removal

### Step 2: Clear Extension Data

1. Open Chrome menu → **Settings**
2. Go to **Privacy and security** → **Clear browsing data**
3. Select:
   - ✅ Cookies and other site data
   - ✅ Cached images and files
4. Time range: **All time**
5. Click **Clear data**

### Step 3: Reload the Extension

1. Go back to `chrome://extensions/`
2. Click **Load unpacked**
3. Select the `wells-fargo-quick-locators` folder
4. Extension should load successfully ✅

---

## 🔍 Verification

After reloading:

1. Visit any website (example.com)
2. Open DevTools (F12)
3. Look for **"Quick Locators"** tab
4. Click it
5. Click the blue **"Click to Select Element on Page"** button
6. Hover over elements - they should show blue outline ✅

If you see the blue outline, it's working!

---

## 🛠️ What Was Fixed

We updated the extension with:

1. **Updated `manifest.json`**

- Added a `background.service_worker` entry to register `background.js`
- This enables programmatic content-script injection and reliable DevTools communication

2. **Added `background.js` (service worker)**

- The background worker injects `content-script.js` into pages using `chrome.scripting.executeScript()` when selection is started
- It also relays messages between the DevTools panel and the content script

3. **Updated `panel.js` and `devtools.js`**

- Panel now connects to the background service worker and requests injection/selection
- Improved error handling and clearer user messages

---

## ⚠️ Common Issues & Solutions

### Issue 1: "Cannot read or change site's data" still appears

**Solution:**

- [ ] Reload the extension (Step 1-3 above)
- [ ] Try a different website
- [ ] Close and reopen DevTools (F12 → F12)
- [ ] Restart Chrome

### Issue 2: "Quick Locators" tab not visible

**Solution:**

- [ ] Refresh the website page (F5)
- [ ] Close DevTools completely (F12)
- [ ] Open DevTools again (F12)
- [ ] Look for "Quick Locators" tab

### Issue 3: Extension removed itself

**Solution:**

- Chrome sometimes removes extensions with permission issues
- Follow the Quick Fix steps above to reinstall

### Issue 4: Works on some sites but not others

**Solution:**
This is expected! Some sites (Chrome extensions pages, other extensions) restrict access:

- ❌ `chrome://` pages (Chrome system pages)
- ❌ `chrome-extension://` pages
- ❌ Third-party extension pages
- ✅ All regular websites (example.com, google.com, etc.)

---

## 📋 Why Does This Happen?

Chrome requires extensions to declare:

1. **Which sites they can access** → `host_permissions`
2. **Which content they inject** → `content_scripts`
3. **What permissions they need** → `permissions`

The original setup was missing the `content_scripts` declaration, which is required for the selection feature to work.

---

## ✨ Technical Details

### What Changed in `manifest.json`

**Before:**

```json
{
  "permissions": ["activeTab", "scripting"],
  "host_permissions": ["<all_urls>"]
}
```

**After:**

```json
{
  "permissions": ["activeTab", "scripting", "webRequest"],
  "host_permissions": ["<all_urls>"],
  "background": {
    "service_worker": "background.js"
  }
}
```

### What This Means

- `content_scripts` tells Chrome to run `content-script.js` on all websites
- `run_at: "document_start"` ensures it loads early
- `matches: ["<all_urls>"]` means it applies to every website
- `host_permissions: ["<all_urls>"]` gives it access to manipulate these sites

---

## 🧪 Testing the Fix

### Quick Test

1. Load the extension (after fix)
2. Visit https://example.com
3. Press F12 → Quick Locators tab
4. Click "Click to Select Element on Page"
5. Hover over the big "Example Domain" heading
6. You should see a **blue dashed outline** ✅
7. Click it
8. Locators should appear
9. Click Copy
10. Open notepad and paste (Ctrl+V)
11. You should see: `page.locator('h1')` ✅

If all these work, the fix is successful!

---

## 📞 Still Having Issues?

### Checklist

- [ ] Followed all 3 steps in Quick Fix
- [ ] Restarted Chrome completely
- [ ] Tried on a different website
- [ ] Checked console for error messages (F12 → Console tab)
- [ ] Extension shows in `chrome://extensions/` as enabled

### Debug Mode

1. Go to `chrome://extensions/`
2. Find "WellsFargo - Quick Locators"
3. Click **"Details"**
4. Scroll down to **"Errors"** section
5. If there are errors listed, note them

### Error Messages to Understand

| Error                               | Meaning                    | Solution         |
| ----------------------------------- | -------------------------- | ---------------- |
| "Cannot read or change site's data" | Missing content script     | Follow Quick Fix |
| "Refused to load the script"        | Content script blocked     | Reload extension |
| "chrome.runtime.lastError"          | Script communication error | Restart Chrome   |

---

## 🎯 Next Steps

Once the fix is complete:

1. ✅ Test on various websites
2. ✅ Read [QUICKSTART.md](QUICKSTART.md) for usage guide
3. ✅ Check [TESTING.md](TESTING.md) for comprehensive tests
4. ✅ Report any remaining issues

---

## 📚 Related Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - How to use the extension
- **[README.md](README.md)** - Complete documentation
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Technical details
- **[TESTING.md](TESTING.md)** - Testing procedures

---

## 💡 Understanding Chrome Extensions

### Why These Permissions?

```
┌─────────────────────────────────────┐
│  Browser Asks Permission For:        │
├─────────────────────────────────────┤
│ 1. What sites? → host_permissions   │
│ 2. What code? → content_scripts     │
│ 3. What actions? → permissions      │
└─────────────────────────────────────┘
        ↓
┌─────────────────────────────────────┐
│  User Approves:                      │
│  "I trust this extension with this"  │
└─────────────────────────────────────┘
        ↓
┌─────────────────────────────────────┐
│  Extension Can Now:                  │
│  - Read DOM                          │
│  - Listen to clicks                  │
│  - Highlight elements                │
│  - Send data to DevTools             │
└─────────────────────────────────────┘
```

---

## ✅ Confirmation

You'll know it's fixed when:

1. ✅ Extension loads in `chrome://extensions/`
2. ✅ "Quick Locators" tab appears in DevTools
3. ✅ Selection mode button works (turns green)
4. ✅ Elements highlight when hovering
5. ✅ Locators generate when you click
6. ✅ Copy button works

---

**If you followed these steps and it still doesn't work, please check the console (F12 → Console) for error messages and report them.**

---

**Happy Testing! 🎯**

---

**Last Updated**: May 26, 2026  
**Version**: 1.0 Fix
