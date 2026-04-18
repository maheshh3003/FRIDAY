// Listen for messages from content scripts and proxy API calls
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

  // Fetch vault profiles
  if (message.type === "FRIDAY_GET_PROFILES") {
    fetch("http://127.0.0.1:8000/api/vault/profiles")
      .then(res => res.json())
      .then(data => sendResponse({ success: true, data }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }

  // Autofill with selected profile
  if (message.type === "FRIDAY_AUTOFILL") {
    fetch("http://127.0.0.1:8000/api/extension/autofill", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: message.fields, profile_id: message.profile_id || null })
    })
    .then(res => res.json())
    .then(data => sendResponse({ success: true, data }))
    .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }
});

// Inject content.js when the extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });
  }
});
