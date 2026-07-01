//AutoComplete Core Logic - Gemini API Integration

console.log('[AUTO] autoComplete.js file started loading');

const AutoComplete = {
    // Default fallback suggestions
    suggestions: [
        'Apple', 'Application', 'Appreciate',
        'Banana', 'Beautiful', 'Because',
        'Camera', 'Computer', 'Complete',
        'Database', 'Develop', 'Design'
    ],
    
    async getSuggestions(input) {
        console.log('[AutoComplete] Getting suggestions for:', input);
        
        // First, try to get from local storage cache
        const cached = await this.getFromCache(input);
        if (cached && cached.length > 0) {
            console.log('[AutoComplete] Using cached suggestions:', cached);
            return cached;
        }
        
        // If not in cache, request from Gemini API via background worker
        return this.requestFromGemini(input);
    },
    
    async getFromCache(input) {
        console.log('[AUTO] Requesting cache from background worker for:', input);
        return new Promise((resolve) => {
            chrome.runtime.sendMessage(
                { 
                    type: 'GET_CACHE',
                    input: input
                },
                (response) => {
                    console.log('[AUTO] Cache response:', response);
                    resolve(response && response.suggestions ? response.suggestions : []);
                }
            );
        });
    },
    
    async requestFromGemini(input) {
        console.log('[AutoComplete] Requesting from Gemini for input:', input);
        return new Promise((resolve) => {
            chrome.runtime.sendMessage(
                { 
                    type: 'GET_GEMINI_SUGGESTIONS',
                    input: input
                },
                (response) => {
                    console.log('[AutoComplete] Response from background:', response);
                    if (response && response.suggestions && response.suggestions.length > 0) {
                        console.log('[AutoComplete] Received from Gemini:', response.suggestions);
                        resolve(response.suggestions);
                    } else if (response && response.error) {
                        console.warn('[AutoComplete] API Error:', response.error);
                        resolve(this.suggestions); // Fallback to default
                    } else {
                        console.log('[AutoComplete] Using fallback suggestions');
                        resolve(this.suggestions);
                    }
                }
            );
        });
    },
    
    // Dropdown UI component
    Dropdown: class {
        constructor(input) {
            this.input = input;
            this.selectedIndex = -1;
            this.suggestions = [];
            this.element = this.createDropdownElement();
            this.attachEventListeners();
        }
        
        createDropdownElement() {
            const dropdown = document.createElement('div');
            dropdown.className = 'autocomplete-dropdown';
            dropdown.style.cssText = `
                position: absolute;
                background: white;
                border: 1px solid #ccc;
                border-radius: 4px;
                max-height: 200px;
                overflow-y: auto;
                z-index: 10000;
                min-width: 200px;
                display: none;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                font-family: Arial, sans-serif;
            `;
            
            return dropdown;
        }
        
        show(suggestions, input) {
            console.log('[Dropdown] Showing suggestions:', suggestions);
            this.suggestions = suggestions;
            this.selectedIndex = -1;
            this.updatePosition(input);
            this.render(suggestions);
            this.element.style.display = 'block';
            console.log('[Dropdown] Dropdown displayed');
        }
        
        hide() {
            this.element.style.display = 'none';
        }
        
        updatePosition(input) {
            const rect = input.getBoundingClientRect();
            this.element.style.top = (rect.bottom + window.scrollY) + 'px';
            this.element.style.left = (rect.left + window.scrollX) + 'px';
            this.element.style.width = rect.width + 'px';
        }
        
        render(suggestions) {
            this.element.innerHTML = '';
            
            if (suggestions.length === 0) {
                const noResult = document.createElement('div');
                noResult.textContent = 'No suggestions';
                noResult.style.cssText = 'padding: 8px 12px; color: #999;';
                this.element.appendChild(noResult);
                return;
            }
            
            suggestions.forEach((suggestion, index) => {
                const item = document.createElement('div');
                item.className = 'autocomplete-item';
                item.textContent = suggestion;
                item.style.cssText = `
                    padding: 8px 12px;
                    cursor: pointer;
                    border-bottom: 1px solid #eee;
                    font-size: 14px;
                `;
                
                item.addEventListener('click', () => this.selectItem(suggestion));
                item.addEventListener('mouseover', () => this.highlightItem(index));
                
                this.element.appendChild(item);
            });
        }
        
        highlightItem(index) {
            const items = this.element.querySelectorAll('.autocomplete-item');
            items.forEach((item, i) => {
                if (i === index) {
                    item.style.backgroundColor = '#4CAF50';
                    item.style.color = 'white';
                    this.selectedIndex = index;
                } else {
                    item.style.backgroundColor = 'white';
                    item.style.color = 'black';
                }
            });
        }
        
        selectItem(suggestion) {
            this.input.value = suggestion;
            this.hide();
            
            // Save to cache via background worker
            const inputLower = this.input.value.toLowerCase();
            chrome.runtime.sendMessage(
                { 
                    type: 'SAVE_CACHE',
                    input: inputLower,
                    suggestion: suggestion
                },
                (response) => {
                    console.log('[AUTO] Cache saved:', response);
                }
            );
            
            // Trigger input event for any listeners
            const event = new Event('input', { bubbles: true });
            this.input.dispatchEvent(event);
        }
        
        attachEventListeners() {
            this.input.addEventListener('keydown', (e) => {
                if (this.element.style.display === 'block') {
                    EventHandler.handleDropdownKeydown(e, this);
                }
            });
        }
    }
};

console.log('[AUTO] AutoComplete object created and ready');
console.log('[AUTO] autoComplete.js file finished loading');