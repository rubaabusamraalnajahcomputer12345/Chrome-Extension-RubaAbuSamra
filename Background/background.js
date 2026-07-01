//Background Service Worker - Gemini API Handler
//Send requests to Gemini API and manage caching of suggestions
//Receives messages from content scripts and responds with suggestions
console.log('[Background] Service Worker loaded');

// Get API key from storage
let GEMINI_API_KEY = '';
chrome.storage.local.get(['geminiApiKey'], (result) => {
    GEMINI_API_KEY = result.geminiApiKey || '';
    console.log('[Background] API Key loaded:', GEMINI_API_KEY ? 'Present' : 'Not set');
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('[Background] Message received:', request.type, 'from:', sender.url);
    
    if (request.type === 'GET_CACHE') {
        console.log('[Background] Processing GET_CACHE for:', request.input);
        const cacheKey = 'suggestions_' + request.input.toLowerCase();
        chrome.storage.local.get([cacheKey], (result) => {
            const suggestions = result[cacheKey] || [];
            console.log('[Background] Cache hit:', suggestions.length, 'suggestions');
            sendResponse({ suggestions: suggestions });
        });
        return true;
    } else if (request.type === 'SAVE_CACHE') {
        console.log('[Background] Processing SAVE_CACHE for:', request.input);
        const cacheKey = 'suggestions_' + request.input.toLowerCase();
        chrome.storage.local.get([cacheKey], (result) => {
            let suggestions = result[cacheKey] || [];
            if (!suggestions.includes(request.suggestion)) {
                suggestions.unshift(request.suggestion);
            }
            chrome.storage.local.set({ [cacheKey]: suggestions.slice(0, 10) }, () => {
                console.log('[Background] Cache saved');
                sendResponse({ success: true });
            });
        });
        return true;
    } else if (request.type === 'GET_GEMINI_SUGGESTIONS') {
        console.log('[Background] Processing GET_GEMINI_SUGGESTIONS');
        handleGeminiRequest(request.input, sendResponse);
        return true; 
    } else if (request.type === 'SET_API_KEY') {
        console.log('[Background] Setting API key');
        chrome.storage.local.set({ geminiApiKey: request.apiKey }, () => {
            GEMINI_API_KEY = request.apiKey;
            console.log('[Background] API Key saved successfully');
            sendResponse({ success: true });
        });
        return true;
    } else {
        console.warn('[Background] Unknown message type:', request.type);
    }
});

async function handleGeminiRequest(input, sendResponse) {
    if (!GEMINI_API_KEY) {
        console.log('[Background] No API key set');
        sendResponse({ suggestions: [], error: 'API key not configured' });
        return;
    }
    
    try {
        console.log('[Background] Fetching suggestions for:', input);
        const suggestions = await fetchFromGemini(input);
        
        // Save suggestions to cache
        const cacheKey = 'suggestions_' + input.toLowerCase();
        chrome.storage.local.get([cacheKey], (result) => {
            let cached = result[cacheKey] || [];
            suggestions.forEach(s => {
                if (!cached.includes(s)) {
                    cached.unshift(s);
                }
            });
            chrome.storage.local.set({ [cacheKey]: cached.slice(0, 10) }, () => {
                console.log('[Background] Cached suggestions:', cached);
                sendResponse({ suggestions: suggestions });
            });
        });
    } catch (error) {
        console.error('[Background] Error fetching from Gemini:', error);
        sendResponse({ suggestions: [], error: error.message });
    }
}
//Fetch suggestions from Gemini API
async function fetchFromGemini(input) {
    const prompt = `Provide 1 autocomplete suggestions for the input: "${input}". Return ONLY the suggestions as a JSON array, one per line, nothing else. Example format: ["suggestion1", "suggestion2", "suggestion3", "suggestion4", "suggestion5"]`;
    
const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 100
            }
        })
    });
    
    if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    
    if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
        const text = data.candidates[0].content.parts[0].text;
        console.log('[Background] Gemini response:', text);
        
        try {
            const suggestions = JSON.parse(text);
            return Array.isArray(suggestions) ? suggestions.slice(0, 5) : [text];
        } catch (e) {
            return [text];
        }
    }
    
    throw new Error('Unexpected Gemini API response format');
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete') {
        console.log('[Background] Tab loaded:', tab.url);
    }
});