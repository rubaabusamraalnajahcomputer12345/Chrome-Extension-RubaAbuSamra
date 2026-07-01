// Test page script for AutoComplete extension

function saveApiKey() {
    const apiKey = document.getElementById('apiKey').value.trim();
    const status = document.getElementById('status');
    
    if (!apiKey) {
        showStatus('Please enter an API key', 'error');
        return;
    }
    
    if (!apiKey.startsWith('AIza') && !apiKey.startsWith('AQ.')) {
        showStatus('Invalid API key format (should start with "AIza" or "AQ.")', 'error');
        return;
    }
    
    if (chrome?.runtime?.sendMessage) {
        chrome.runtime.sendMessage({ type: 'SET_API_KEY', apiKey: apiKey }, (response) => {
            if (response && response.success) {
                showStatus('✅ API Key saved successfully! Try typing in the fields below.', 'success');
                document.getElementById('apiKey').value = '';
            } else {
                showStatus('❌ Failed to save API key. Check console for errors.', 'error');
            }
        });
    } else {
        alert("Extension API not available. Open this page inside Chrome extension.");
    }
}

function viewCache() {
    chrome.storage.local.get(null, (result) => {
        const cacheOutput = document.getElementById('cacheOutput');
        const suggestions = {};
        
        for (let key in result) {
            if (key.startsWith('suggestions_')) {
                suggestions[key] = result[key];
            }
        }
        
        if (Object.keys(suggestions).length === 0) {
            cacheOutput.textContent = 'No cached suggestions yet. Try typing in the input fields!';
        } else {
            cacheOutput.textContent = JSON.stringify(suggestions, null, 2);
        }
        cacheOutput.style.display = 'block';
    });
}

function clearCache() {
    if (confirm('⚠️ Clear all cached suggestions?')) {
        chrome.storage.local.clear(() => {
            showStatus('✅ Cache cleared!', 'success');
            document.getElementById('cacheOutput').style.display = 'none';
        });
    }
}

function showStatus(message, type) {
    const status = document.getElementById('status');
    status.textContent = message;
    status.className = 'status ' + type;
    
    if (type === 'success') {
        setTimeout(() => {
            status.className = 'status';
        }, 5000);
    }
}

// Check if API key is already set
window.addEventListener('load', () => {
    chrome.storage.local.get(['geminiApiKey'], (result) => {
        if (result.geminiApiKey) {
            showStatus('✅ API Key is configured and ready!', 'info');
        } else {
            showStatus('⚠️ API Key not set yet. Please configure it above.', 'error');
        }
    });
    
    // Add event listeners for buttons
    const saveBtn = document.getElementById('saveApiKeyBtn');
    const viewCacheBtn = document.getElementById('viewCacheBtn');
    const clearCacheBtn = document.getElementById('clearCacheBtn');
    
    if (saveBtn) saveBtn.addEventListener('click', saveApiKey);
    if (viewCacheBtn) viewCacheBtn.addEventListener('click', viewCache);
    if (clearCacheBtn) clearCacheBtn.addEventListener('click', clearCache);
});
