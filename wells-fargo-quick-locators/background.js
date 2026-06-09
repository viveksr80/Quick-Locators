chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
    if (!request) return;

    // Messages from the DevTools panel
    if (request.source === 'panel' && request.tabId && request.action) {
        const tabId = request.tabId;
        const action = request.action;

        (async () => {
            try {
                const tab = await chrome.tabs.get(tabId);
                console.log('[BG] Tab URL:', tab.url);

                if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:')) {
                    const error = `Cannot run ${action} on restricted pages (${tab.url})`;
                    console.error('[BG]', error);
                    chrome.runtime.sendMessage({ source: 'background', action: 'error', error, tabId });
                    return;
                }

                try {
                    await chrome.scripting.executeScript({
                        target: { tabId },
                        files: ['content-script.js']
                    });
                    console.log(`[BG] Content script ensured for tab ${tabId}.`);
                } catch (e) {
                    const error = `Failed to inject content script for ${action}: ` + e.message;
                    console.error('[BG]', error);
                    chrome.runtime.sendMessage({ source: 'background', action: 'error', error, tabId });
                    return;
                }

                console.log(`[BG] Sending ${action} message to main frame of tab ${tabId}.`);

                const resp = await Promise.race([
                    new Promise(resolve => {
                        chrome.tabs.sendMessage(tabId, { action: action }, { frameId: 0 }, (response) => {
                            if (chrome.runtime.lastError) {
                                const errorMsg = chrome.runtime.lastError.message;
                                console.warn(`[BG] chrome.tabs.sendMessage failed for ${action} to tab ${tabId} (frame 0): ${errorMsg}`);
                                resolve({ error: errorMsg });
                            } else {
                                resolve(response);
                            }
                        });
                    }),
                    new Promise(resolve => setTimeout(() => {
                        console.warn(`[BG] Content script response timed out for ${action} to tab ${tabId} (frame 0).`);
                        resolve({ error: 'Content script response timed out.' });
                    }, 5000))
                ]);

                if (resp && resp.error) {
                    const error = `Failed to send ${action} message to content script (tab ${tabId}, frame 0): ` + resp.error;
                    console.error('[BG]', error);
                    chrome.runtime.sendMessage({ source: 'background', action: 'error', error, tabId });
                } else if (
                    !resp ||
                    (action === 'startSelection' && resp.status !== 'selection started') ||
                    (action === 'stopSelection' && resp.status !== 'selection stopped') ||
                    (action !== 'startSelection' && action !== 'stopSelection' && !resp.action && !resp.element)
                ) {
                    const error = `Content script sent an invalid or empty response for ${action} to tab ${tabId} (frame 0).`;
                    console.error('[BG]', error);
                    chrome.runtime.sendMessage({ source: 'background', action: 'error', error, tabId });
                } else {
                    console.log(`[BG] ${action} message sent successfully to content script. Relaying response to panel:`, resp);
                    const responseMessage = { source: 'background', tabId, ...resp };
                    chrome.runtime.sendMessage(responseMessage);
                }
            } catch (e) {
                const error = `An unexpected error occurred during ${action} for tab ${tabId}: ` + e.message;
                console.error('[BG]', error);
                chrome.runtime.sendMessage({ source: 'background', action: 'error', error, tabId });
            }
        })();
        return;
    }

    // Messages from the content script
    if (sender && sender.tab && sender.tab.id && request.action === 'elementSelected') {
        chrome.runtime.sendMessage({ source: 'background', tabId: sender.tab.id, ...request });
        return;
    }

    console.warn('Background: unknown runtime message', request, sender);
});
