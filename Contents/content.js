//Entry Point - Initialize the content script
console.log('[CONTENT] Starting content script initialization');

(function() {
    'use strict';
    
    // Wait for the page and all scripts to be ready
    function init() {
        console.log('[CONTENT] Init called, AutoComplete available:', typeof AutoComplete !== 'undefined');
        console.log('[CONTENT] Init called, EventHandler available:', typeof EventHandler !== 'undefined');
        
        if (typeof AutoComplete === 'undefined') {
            console.error('[CONTENT] AutoComplete not defined yet!');
            return;
        }
        if (typeof EventHandler === 'undefined') {
            console.error('[CONTENT] EventHandler not defined yet!');
            return;
        }
        
        console.log('[CONTENT] Both modules loaded, setting up listeners');
        setupAutocompleteListeners();
        observeDOMChanges();
    }
    
    // Try to initialize immediately or wait
    if (document.readyState === 'loading') {
        console.log('[CONTENT] Document loading, waiting for DOMContentLoaded');
        document.addEventListener('DOMContentLoaded', init);
    } else if (typeof AutoComplete === 'undefined') {
        console.log('[CONTENT] Document ready but AutoComplete not loaded yet, waiting 100ms');
        setTimeout(init, 100);
    } else {
        console.log('[CONTENT] Document ready and modules loaded, initializing now');
        init();
    }
    
    function setupAutocompleteListeners() {
        console.log('[CONTENT] Setting up autocomplete listeners');
        const inputs = document.querySelectorAll('input[type="text"], textarea, input:not([type])');
        console.log('[CONTENT] Found', inputs.length, 'input fields');
        
        inputs.forEach((input, index) => {
            input.addEventListener('focus', handleInputFocus);
            input.addEventListener('input', handleInputChange);
        });
    }
    
    function handleInputFocus(event) {
        const input = event.target;
        if (!input.autocompleteDropdown) {
            console.log('[CONTENT] Creating dropdown');
            const dropdown = new AutoComplete.Dropdown(input);
            input.autocompleteDropdown = dropdown;
            document.body.appendChild(dropdown.element);
        }
    }
    
    async function handleInputChange(event) {
        const input = event.target;
        const value = input.value.trim();
        
        if (value.length > 0) {
            console.log('[CONTENT] Getting suggestions for:', value);
            const suggestions = await AutoComplete.getSuggestions(value);
            console.log('[CONTENT] Got suggestions:', suggestions);
            if (input.autocompleteDropdown) {
                input.autocompleteDropdown.show(suggestions, input);
            }
        } else if (input.autocompleteDropdown) {
            input.autocompleteDropdown.hide();
        }
    }
    
    function observeDOMChanges() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && (node.matches('input, textarea') || node.querySelector('input, textarea'))) {
                        setupAutocompleteListeners();
                    }
                });
            });
        });
        
        observer.observe(document.body, { childList: true, subtree: true });
    }
})();

console.log('[CONTENT] Content script loaded');