//Service for handling data and communication with Gemini API

const AutoCompleteService = {
    // Store user custom suggestions
    customSuggestions: [],
    geminiApiKey: '',
    
    async loadCustomSuggestions() {
        return new Promise((resolve) => {
            chrome.storage.local.get(['customSuggestions'], (result) => {
                this.customSuggestions = result.customSuggestions || [];
                resolve(this.customSuggestions);
            });
        });
    },
    
    async saveSuggestion(suggestion) {
        if (!this.customSuggestions.includes(suggestion)) {
            this.customSuggestions.push(suggestion);
            return new Promise((resolve) => {
                chrome.storage.local.set({ customSuggestions: this.customSuggestions }, resolve);
            });
        }
    },
    
    async setGeminiApiKey(apiKey) {
        this.geminiApiKey = apiKey;
        return new Promise((resolve) => {
            chrome.runtime.sendMessage(
                { type: 'SET_API_KEY', apiKey: apiKey },
                (response) => {
                    if (response && response.success) {
                        console.log('[Service] Gemini API key saved successfully');
                        resolve(true);
                    } else {
                        resolve(false);
                    }
                }
            );
        });
    },
    
    async getGeminiApiKey() {
        return new Promise((resolve) => {
            chrome.storage.local.get(['geminiApiKey'], (result) => {
                this.geminiApiKey = result.geminiApiKey || '';
                resolve(this.geminiApiKey);
            });
        });
    },
    
    async clearCache(input) {
        const cacheKey = 'suggestions_' + input.toLowerCase();
        return new Promise((resolve) => {
            chrome.storage.local.remove([cacheKey], resolve);
        });
    },
    
    async getAllCachedSuggestions() {
        return new Promise((resolve) => {
            chrome.storage.local.get(null, (result) => {
                const suggestions = {};
                for (let key in result) {
                    if (key.startsWith('suggestions_')) {
                        suggestions[key] = result[key];
                    }
                }
                resolve(suggestions);
            });
        });
    },
    
    getAllSuggestions() {
        return [...AutoComplete.suggestions, ...this.customSuggestions];
    }
};

console.log('[Service] Module loaded with Gemini API support');