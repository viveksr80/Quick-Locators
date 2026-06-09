let selectedElement = null;
let isSelecting = false;
let pendingSelectionTimeoutId = null;
const SELECTION_REQUEST_TIMEOUT_MS = 7000;

// UI Elements
const selectorBtn = document.getElementById('element-selector-btn');
const locatorsContainer = document.getElementById('locators-container');
const elementInfoDiv = document.getElementById('element-info');
const statusMessage = document.getElementById('status-message');

function clearPendingSelectionTimeout() {
    if (pendingSelectionTimeoutId) {
        clearTimeout(pendingSelectionTimeoutId);
        pendingSelectionTimeoutId = null;
    }
}

function startPendingSelectionTimeout(action) {
    clearPendingSelectionTimeout();
    pendingSelectionTimeoutId = setTimeout(() => {
        pendingSelectionTimeoutId = null;
        selectorBtn.disabled = false;
        selectorBtn.textContent = selectorBtn.classList.contains('active')
            ? 'Click to Deselect (or select element on page)'
            : 'Click to Select Element on Page';
        showStatus(`Selection request timed out for ${action}. Please try again.`, 'error');
    }, SELECTION_REQUEST_TIMEOUT_MS);
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (!request || request.source !== 'background') return;
    if (request.tabId !== chrome.devtools.inspectedWindow.tabId) return;

    clearPendingSelectionTimeout();
    console.log('[PANEL] Received message from background:', request);

    if (request.action === 'elementSelected') {
        selectedElement = request.element;
        displayLocators(selectedElement.locators);
        isSelecting = false;
        selectorBtn.classList.remove('active');
        selectorBtn.textContent = 'Click to Select Element on Page';
        selectorBtn.disabled = false;
        showStatus('Element selected!', 'success');
        return;
    }

    if (request.action === 'error') {
        console.error('Extension error:', request.error);
        isSelecting = false;
        selectorBtn.classList.remove('active');
        selectorBtn.textContent = 'Click to Select Element on Page';
        selectorBtn.disabled = false;
        showStatus(`Error: ${request.error}`, 'error');
        return;
    }

    if (request.status === 'selection started') {
        isSelecting = true;
        selectorBtn.classList.add('active');
        selectorBtn.textContent = 'Click to Deselect (or select element on page)';
        selectorBtn.disabled = false;
        showStatus('Move your cursor over the page and click to select an element', 'info');
        return;
    }

    if (request.status === 'selection stopped') {
        isSelecting = false;
        selectorBtn.classList.remove('active');
        selectorBtn.textContent = 'Click to Select Element on Page';
        selectorBtn.disabled = false;
        showStatus('', '');
        return;
    }
});

// Toggle element selector
selectorBtn.addEventListener('click', () => {
    // Determine the action based on the current UI state, not the internal `isSelecting` flag
    // The internal `isSelecting` flag will be updated by messages from content script
    const action = selectorBtn.classList.contains('active') ? 'stopSelection' : 'startSelection';

    if (action === 'startSelection') {
        // Temporarily update UI to show "pending" or "activating" state
        selectorBtn.textContent = 'Activating selection...';
        selectorBtn.disabled = true; // Disable to prevent multiple clicks
        showStatus('Requesting selection mode...', 'info');
        chrome.runtime.sendMessage({
            source: 'panel',
            action: 'startSelection',
            tabId: chrome.devtools.inspectedWindow.tabId
        });
        startPendingSelectionTimeout(action);
    } else { // action === 'stopSelection'
        // Temporarily update UI to show "pending" or "deactivating" state
        selectorBtn.textContent = 'Deactivating selection...';
        selectorBtn.disabled = true; // Disable to prevent multiple clicks
        showStatus('Requesting deactivation...', 'info');
        chrome.runtime.sendMessage({
            source: 'panel',
            action: 'stopSelection',
            tabId: chrome.devtools.inspectedWindow.tabId
        });
        startPendingSelectionTimeout(action);
    }
});

// Display locators for the selected element
function displayLocators(locatorsWithCounts) { // Removed duplicate function definition
    locatorsContainer.innerHTML = '';
    elementInfoDiv.style.display = 'block';
    elementInfoDiv.innerHTML = '';

    // Display element information
    const info = document.createElement('div');
    info.innerHTML = `
        ${selectedElement.tagName ? `<div class="element-info-item">
            <span class="element-info-label">Tag:</span> <span class="element-info-value">&lt;${selectedElement.tagName.toLowerCase()}&gt;</span>
        </div>` : ''}
        ${selectedElement.id ? `<div class="element-info-item">
            <span class="element-info-label">ID:</span> <span class="element-info-value">#${selectedElement.id}</span>
        </div>` : ''}
        ${selectedElement.classes ? `<div class="element-info-item">
            <span class="element-info-label">Classes:</span> <span class="element-info-value">${selectedElement.classes}</span>
        </div>` : ''}
        ${selectedElement.text ? `<div class="element-info-item">
            <span class="element-info-label">Text:</span> <span class="element-info-value">${selectedElement.text.substring(0, 50)}${selectedElement.text.length > 50 ? '...' : ''}</span>
        </div>` : ''}
    `;
    elementInfoDiv.appendChild(info);

    if (locatorsWithCounts.length === 0) {
        const noLocators = document.createElement('div');
        noLocators.className = 'locator-info visible';
        noLocators.innerHTML = '<p>Unable to generate locators for this element.</p>';
        locatorsContainer.appendChild(noLocators);
    } else {
        locatorsWithCounts.forEach((locator, index) => {
            const locatorDiv = document.createElement('div');
            locatorDiv.className = 'locator-info visible';

            const label = document.createElement('div');
            label.className = 'locator-label';
            label.innerHTML = `Strategy ${index + 1}: ${locator.type} ${locator.count > 0 ? `<span class="locator-count">Matches: ${locator.count}</span>` : ''}`;

            const code = document.createElement('div');
            code.className = 'locator-code';
            code.textContent = locator.locator;

            const copyBtn = document.createElement('button');
            copyBtn.className = 'copy-btn'; // Ensure this class is applied
            copyBtn.textContent = 'Copy';
            copyBtn.addEventListener('click', () => {
                copyToClipboard(locator.locator, copyBtn);
            });

            locatorDiv.appendChild(label);
            locatorDiv.appendChild(code);
            locatorDiv.appendChild(copyBtn);
            locatorsContainer.appendChild(locatorDiv);
        });
    }
}
// Copy text to clipboard
function copyToClipboard(text, button) {
    navigator.clipboard.writeText(text).then(() => {
        button.classList.add('copied');
        button.textContent = 'Copied!';

        setTimeout(() => {
            button.classList.remove('copied');
            button.textContent = 'Copy';
        }, 2000);
    }).catch(err => {
        showStatus('Failed to copy to clipboard', 'error');
        console.error('Failed to copy:', err);
    });
}

// Show status message
function showStatus(message, type) {
    if (!message) {
        statusMessage.classList.remove('visible');
        return;
    }

    statusMessage.textContent = message;
    statusMessage.classList.remove('info', 'success', 'error');
    statusMessage.classList.add(type, 'visible');
}