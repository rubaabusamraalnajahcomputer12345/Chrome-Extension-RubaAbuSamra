

### 1. Get API Key (2 min)
- Go to: https://aistudio.google.com/app/apikey
- Click "Create API Key"
- Copy your key (starts with `AIza...` or `AQ.`)

### 2. Load Extension
- Go to: `chrome://extensions/`
- Enable "Developer mode" (top right)
- Click "Load unpacked"
- Select this folder

### 3. Set API Key
Open Chrome DevTools on **any page** and run:

```javascript
chrome.runtime.sendMessage(
  { type: 'SET_API_KEY', apiKey: 'YOUR_API_KEY_HERE' }, 
  (r) => console.log('✅ Saved!', r)
);
```

Replace `YOUR_API_KEY_HERE` with your actual key.

### 4. Test It!
- Go to any website
- Click an input field
- Start typing → See Gemini suggestions appear! 🎉



## Keyboard Shortcuts

- ⬆️ **Arrow Up** → Previous suggestion
- ⬇️ **Arrow Down** → Next suggestion  
- **Tab** → Select suggestion
- ❌ **Escape** → Close dropdown

## I made an idea , this idea will add every tapped word into cache this will be useful for ending tokens 
## Skills:
Html 
Java Script
CSS
Gemini API

##Challenges:
Integrating and communicating with the Gemini API.
Managing API rate limits and request quotas.
Reducing latency to provide real-time suggestions.
Handling network failures and API errors gracefully.
Designing an efficient caching mechanism.
Supporting different types of input fields and text editors.
Protecting API keys and managing security concerns.
Improving prediction accuracy and suggestion relevance.
Supporting multiple languages, including Arabic and English.
Debugging extension behavior across different websites.
Structuring and organizing the project architecture.

Future Work
Support additional AI providers besides Gemini.
Implement personalized learning based on user behavior.
