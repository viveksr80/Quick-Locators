(function() {
    if (window.__WF_QUICK_LOCATORS_INJECTED__) return;
    window.__WF_QUICK_LOCATORS_INJECTED__ = true;

let isSelecting = false;
let previousElement = null;

console.log('[CONTENT] Content script loaded'); // Line 3

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('[CONTENT] Received message:', request.action);
    
    // sendResponse is used synchronously in this handler.
    // Do not return true unless the response is delivered asynchronously.
    const respond = (response) => sendResponse(response);
    
    if (request.action === 'startSelection') {
        startSelection();
        respond({ status: 'selection started' });
        console.log('[CONTENT] Selection started');
        return false;
    } else if (request.action === 'stopSelection') {
        stopSelection(); // Ensure stopSelection is called
        respond({ status: 'selection stopped' });
        console.log('[CONTENT] Selection stopped');
        return false;
    }
    return false;
});

// Start element selection
function startSelection() {
    isSelecting = true;
    document.addEventListener('mouseover', highlightElement, true);
    document.addEventListener('click', selectElement, true);
    injectSelectionCursorStyle();
}

// Stop element selection
function stopSelection() {
    isSelecting = false;
    document.removeEventListener('mouseover', highlightElement, true);
    document.removeEventListener('click', selectElement, true);
    removeSelectionCursorStyle();

    if (previousElement) {
        previousElement.style.outline = '';
        previousElement = null;
    }
}

function injectSelectionCursorStyle() {
    if (document.getElementById('wf-quick-locators-cursor-style')) return;

    const style = document.createElement('style');
    style.id = 'wf-quick-locators-cursor-style';
    style.textContent = `
        html, body, html * {
            cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Cline x1='16' y1='0' x2='16' y2='32' stroke='%23d62828' stroke-width='2'/%3E%3Cline x1='0' y1='16' x2='32' y2='16' stroke='%23d62828' stroke-width='2'/%3E%3Ccircle cx='16' cy='16' r='4' fill='%23ffffff' stroke='%23d62828' stroke-width='2'/%3E%3C/svg%3E") 16 16, crosshair !important;
        }
    `;
    document.documentElement.appendChild(style);
}

function removeSelectionCursorStyle() {
    const style = document.getElementById('wf-quick-locators-cursor-style');
    if (style) {
        style.remove();
    }
}

// Highlight element on mouseover
function highlightElement(e) {
    if (!isSelecting) return;

    e.preventDefault();
    e.stopPropagation();

    if (previousElement && previousElement !== e.target) {
        previousElement.style.outline = '';
    }

    e.target.style.outline = '3px dashed #d62828';
    previousElement = e.target;
}

// Select element on click
function selectElement(e) {
    if (!isSelecting) return;

    e.preventDefault();
    e.stopPropagation();

    let element = e.target;

    // If clicked on a label, span, or other element within a checkbox/radio structure,
    // find and target the actual input element
    if (element.tagName !== 'INPUT' || (element.type !== 'checkbox' && element.type !== 'radio')) {
        const checkboxOrRadio = element.querySelector('input[type="checkbox"], input[type="radio"]');
        if (checkboxOrRadio) {
            element = checkboxOrRadio;
        } else if (element.tagName !== 'INPUT') {
            // Check if element is inside a label that wraps a checkbox/radio
            const parentLabel = element.closest('label');
            if (parentLabel) {
                const inputInLabel = parentLabel.querySelector('input[type="checkbox"], input[type="radio"]');
                if (inputInLabel) {
                    element = inputInLabel;
                }
            }
        }
    }

    const elementData = extractElementDataAndGenerateLocators(element);

    // Send the selected element data to the panel, checking if the runtime is still active
    // This is a one-way message, so no 'sendResponse' is expected from its listener.
    if (chrome.runtime && chrome.runtime.id) {
        chrome.runtime.sendMessage({
            action: 'elementSelected',
            element: elementData
        });
    } else {
        console.warn('[CONTENT] Extension runtime is no longer active. Cannot send elementSelected message.');
    }

    stopSelection();
}

// Extract element data and generate locators with uniqueness counts
function extractElementDataAndGenerateLocators(element) {
    const data = {
        tagName: element.tagName,
        id: element.id || '',
        classes: element.className || '',
        text: element.innerText ? element.innerText.trim() : '',
        attributes: {},
        cssPath: generateCSSPath(element),
        locators: []
    };

    // Extract attributes
    const allAttributes = {};
    if (element.attributes) {
        for (let attr of element.attributes) {
            allAttributes[attr.name] = attr.value;
        }
    }
    data.attributes = allAttributes;

    // Check if this is a checkbox or radio for special handling
    const isCheckboxOrRadio = data.tagName === 'INPUT' && (data.attributes.type === 'checkbox' || data.attributes.type === 'radio');
    let associatedLabelText = '';
    
    if (isCheckboxOrRadio) {
        // Find associated label text
        const forAttr = data.id ? document.querySelector(`label[for="${data.id}"]`) : null;
        if (forAttr) {
            associatedLabelText = forAttr.innerText?.trim() || '';
        } else {
            // Check if input is inside a label
            const parentLabel = element.closest('label');
            if (parentLabel) {
                // Get label text excluding the input element
                const labelClone = parentLabel.cloneNode(true);
                const inputInClone = labelClone.querySelector('input');
                if (inputInClone) inputInClone.remove();
                associatedLabelText = labelClone.innerText?.trim() || '';
            }
        }
    }

    const generatedLocators = [];

    // For checkboxes/radios, prioritize ID and Name first
    if (isCheckboxOrRadio) {
        // Strategy 1: By ID (highest priority for form controls)
        if (data.id) {
            const locator = `page.locator('#${data.id}')`;
            generatedLocators.push({ type: 'ID', locator: locator, count: getLocatorCount('css', `#${data.id}`) });
        }

        // Strategy 2: By Name (second priority for form controls)
        if (data.attributes.name) {
            const locator = `page.locator('[name="${data.attributes.name}"]')`;
            generatedLocators.push({ type: 'Name', locator: locator, count: getLocatorCount('css', `[name="${data.attributes.name}"]`) });
        }

        // Strategy 3: By Role with associated label text
        if (associatedLabelText) {
            const escapedText = associatedLabelText.replace(/'/g, "\\'");
            const role = data.attributes.type === 'checkbox' ? 'checkbox' : 'radio';
            const locator = `page.getByRole('${role}', { name: '${escapedText}' })`;
            generatedLocators.push({ type: `Role (${role}) + Label`, locator: locator, count: 1 });
        }

        // Strategy 4: By Label (if associated)
        if (associatedLabelText) {
            const escapedText = associatedLabelText.replace(/'/g, "\\'");
            const locator = `page.getByLabel('${escapedText}')`;
            generatedLocators.push({ type: 'Label', locator: locator, count: 1 });
        }

        // Strategy 5: By Test ID (if available)
        if (data.attributes['data-testid']) {
            const locator = `page.getByTestId('${data.attributes['data-testid']}')`;
            generatedLocators.push({ type: 'Test ID', locator: locator, count: getLocatorCount('css', `[data-testid="${data.attributes['data-testid']}"]`) });
        }
    } else {
        // Original logic for non-checkbox/radio elements

        // Strategy 1: By ID
        if (data.id) {
            const locator = `page.locator('#${data.id}')`;
            generatedLocators.push({ type: 'ID', locator: locator, count: getLocatorCount('css', `#${data.id}`) });
        }

        // Strategy 2: By Test ID (e.g., data-testid)
        if (data.attributes['data-testid']) {
            const locator = `page.getByTestId('${data.attributes['data-testid']}')`;
            generatedLocators.push({ type: 'Test ID', locator: locator, count: getLocatorCount('css', `[data-testid="${data.attributes['data-testid']}"]`) });
        }
    }

    // Strategy: By Role (for interactive elements with text, or specific roles)
    // Skip for checkboxes/radios as we handled them above
    if (!isCheckboxOrRadio) {
        let role = '';
        if (data.tagName === 'A') {
            role = 'link';
        } else if (data.tagName === 'BUTTON' || (data.tagName === 'INPUT' && (data.attributes.type === 'button' || data.attributes.type === 'submit'))) {
            role = 'button';
        } else if (data.tagName === 'IMG' && data.attributes.alt && data.attributes.alt.length > 0) {
            role = 'img';
        } else if (data.tagName.match(/^H[1-6]$/)) {
            role = 'heading';
        }

        if (role && data.text) {
            const escapedText = data.text.replace(/'/g, "\\'");
            const locator = `page.getByRole('${role}', { name: '${escapedText}' })`;
            generatedLocators.push({ type: `Role (${role})`, locator: locator, count: getLocatorCount('role', escapedText, data.tagName) });
        }
    }

    // Skip generic strategies for checkboxes/radios, focus on more specific ones
    if (!isCheckboxOrRadio) {
        // Strategy 4: By Label (for input fields with associated labels or aria-label)
        const labelText = element.labels && element.labels.length > 0 ? element.labels[0].innerText.trim() : element.getAttribute('aria-label');
        if (labelText) {
            const escapedText = labelText.replace(/'/g, "\\'");
            const locator = `page.getByLabel('${escapedText}')`;
            generatedLocators.push({ type: 'Label', locator: locator, count: getLocatorCount('text', escapedText) });
        }

        // Strategy 5: By Placeholder Text (for input fields)
        if (data.attributes.placeholder) {
            const escapedText = data.attributes.placeholder.replace(/'/g, "\\'");
            const locator = `page.getByPlaceholderText('${escapedText}')`;
            generatedLocators.push({ type: 'Placeholder', locator: locator, count: getLocatorCount('text', escapedText) });
        }

        // Strategy 6: By Alt Text (for images)
        if (data.tagName === 'IMG' && data.attributes.alt && data.attributes.alt.length > 0) {
            const escapedText = data.attributes.alt.replace(/'/g, "\\'");
            const locator = `page.getByAltText('${escapedText}')`;
            generatedLocators.push({ type: 'Alt Text', locator: locator, count: getLocatorCount('text', escapedText, 'img') });
        }

        // Strategy 7: By Title (for elements with a title attribute)
        if (data.attributes.title && data.attributes.title.length > 0) {
            const escapedText = data.attributes.title.replace(/'/g, "\\'");
            const locator = `page.getByTitle('${escapedText}')`;
            generatedLocators.push({ type: 'Title', locator: locator, count: getLocatorCount('text', escapedText) });
        }

        // Strategy 8: By Text (generic, after more specific text-based locators)
        const text = data.text.trim().substring(0, 100);
        if (text.length > 0) {
            const escapedText = text.replace(/'/g, "\\'");
            const locator = `page.getByText('${escapedText}')`;
            generatedLocators.push({ type: 'Text', locator: locator, count: getLocatorCount('text', text) });
        }

        // Strategy 9: Chained Locator (Parent > Child)
        const parent = element.parentElement;
        if (parent) {
            const parentSimpleSelector = generateSimpleRelativeCssSelector(parent);
            const childSimpleSelector = generateSimpleRelativeCssSelector(element);
            if (parentSimpleSelector && childSimpleSelector) {
                const chainedLocator = `page.locator('${parentSimpleSelector}').locator('${childSimpleSelector}')`;
                const count = getLocatorCount('css', `${parentSimpleSelector} > ${childSimpleSelector}`);
                generatedLocators.push({ type: 'Chained (Parent > Child)', locator: chainedLocator, count: count });
            }
        }

        // Strategy 10: By Attribute (excluding attributes already covered and the outline style)
        Object.entries(data.attributes).forEach(([attr, value]) => {
            if (!['id', 'class', 'name', 'data-testid', 'alt', 'title', 'placeholder', 'role', 'aria-label', 'type', 'style'].includes(attr) && value && value.length > 0 && !value.includes('outline')) {
                const escapedValueForCss = value.replace(/"/g, '\\"');
                const cssSelectorForValidation = `[${attr}="${escapedValueForCss}"]`;
                generatedLocators.push({ type: `Attribute [${attr}]`, locator: `page.locator('[${attr}="${value}"]')`, count: getLocatorCount('css', cssSelectorForValidation) });
            }
        });

        // Strategy 11: By Class
        if (data.classes) {
            const classSelector = data.classes
                .split(' ')
                .filter(c => c.trim().length > 0)
                .map(c => `.${c}`)
                .join('');
            if (classSelector && getLocatorCount('css', classSelector) > 0) {
                const locator = `page.locator('${classSelector}')`;
                generatedLocators.push({ type: 'Class', locator: locator, count: getLocatorCount('css', classSelector) });
            }
        }

        // Strategy 12: By Tag Name
        if (data.tagName) {
            const locator = `page.locator('${data.tagName.toLowerCase()}')`;
            generatedLocators.push({ type: 'Tag', locator: locator, count: getLocatorCount('css', data.tagName.toLowerCase()) });
        }

        // Strategy 13: By CSS Selector (simple path)
        if (data.cssPath) {
            const locator = `page.locator('${data.cssPath}')`;
            generatedLocators.push({ type: 'CSS Path', locator: locator, count: getLocatorCount('css', data.cssPath) });
        }

        // Strategy 14: By Absolute XPath (Most brittle, typically used as a last resort)
        const absoluteXPath = generateXPath(element);
        if (absoluteXPath) {
            const locator = `page.locator('xpath=${absoluteXPath}')`;
            generatedLocators.push({ type: 'XPath', locator: locator, count: getLocatorCount('xpath', absoluteXPath) });
        }
    }

    data.locators = generatedLocators;
    return data;
}

// Helper to get the count of elements matching a locator
function getLocatorCount(type, selector, tagName = '*') { // tagName is used for filtering in 'text' and 'role' types
    try {
        if (type === 'xpath') {
            const snapshot = document.evaluate(selector, document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
            return snapshot.snapshotLength;
        } else if (type === 'text' || type === 'role') {
            // For Playwright's getByText and getByRole (name option),
            // we approximate uniqueness by counting elements with the relevant tag and text content.
            // This is not a perfect match for Playwright's internal logic but provides a useful count.
            const elements = Array.from(document.querySelectorAll(tagName));
            return elements.filter(el => el.innerText && el.innerText.includes(selector)).length;
        } else { // 'css'
            return document.querySelectorAll(selector).length;
        }
    } catch (e) {
        console.warn(`[CONTENT] Error validating locator (type: ${type}, selector: '${selector}'):`, e.message);
        return -1; // Indicate an invalid or un-validatable locator
    }
}

// Generate CSS path for an element
function generateCSSPath(element) {
    if (element.id !== '')
        return '#' + element.id;

    const names = [];
    while (element.parentElement) {
        if (element.id !== '') {
            names.unshift('#' + element.id);
            break;
        } else {
            if (element === document.body) {
                names.unshift('body');
                break;
            }

            let c = 1, e = element;
            for (; e.previousElementSibling; e = e.previousElementSibling, c++);
            names.unshift(element.tagName.toLowerCase() + ':nth-child(' + c + ')');
            element = element.parentElement;
        }
    }

    return names.join(' > ');
}

// Generate Absolute XPath for an element
function generateXPath(element) {
    if (element.id) {
        return `//*[@id='${element.id}']`;
    }
    if (element === document.body) {
        return '/html/body';
    }

    const siblings = Array.from(element.parentNode.children);
    const sameTagSiblings = siblings.filter(s => s.tagName === element.tagName);

    let path = '';
    if (sameTagSiblings.length > 1) {
        const index = sameTagSiblings.indexOf(element) + 1;
        path = `/${element.tagName.toLowerCase()}[${index}]`;
    } else {
        path = `/${element.tagName.toLowerCase()}`;
    }

    return generateXPath(element.parentNode) + path;
};

// Helper to generate a simple CSS selector for an element relative to its parent
function generateSimpleRelativeCssSelector(element) {
    if (!element || !element.parentElement) return null;

    const tagName = element.tagName.toLowerCase();
    const siblings = Array.from(element.parentElement.children);
    const sameTagSiblings = siblings.filter(s => s.tagName.toLowerCase() === tagName);

    if (sameTagSiblings.length > 1) {
        const index = sameTagSiblings.indexOf(element) + 1;
        return `${tagName}:nth-of-type(${index})`; // nth-of-type is more robust than nth-child for same-tag siblings
    } else {
        return tagName;
    }
}
})();