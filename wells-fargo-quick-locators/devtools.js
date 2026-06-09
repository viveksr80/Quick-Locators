console.log('[DEVTOOLS] DevTools page loaded');

try {
    console.log('[DEVTOOLS] Attempting to connect to background...');
    
    const backgroundPageConnection = chrome.runtime.connect({
        name: "devtools-page"
    });

    console.log('[DEVTOOLS] Connected to background');

    backgroundPageConnection.postMessage({
        name: 'init',
        tabId: chrome.devtools.inspectedWindow.tabId
    });

    console.log('[DEVTOOLS] Connected to background, tab ID:', chrome.devtools.inspectedWindow.tabId);

    console.log('[DEVTOOLS] Creating panel...');
    
    chrome.devtools.panels.create(
        "Quick Locators",
        null,
        "panel.html",
        function(panel) {
            if (chrome.runtime.lastError) {
                console.error('[DEVTOOLS] Panel creation error:', chrome.runtime.lastError);
                return;
            }
            console.log('[DEVTOOLS] Quick Locators panel created successfully!');
        }
    );
    
    console.log('[DEVTOOLS] Panel creation function called');
    
} catch (error) {
    console.error('[DEVTOOLS] Fatal error:', error.message);
    console.error('[DEVTOOLS] Stack:', error.stack);
}