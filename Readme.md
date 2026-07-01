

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
