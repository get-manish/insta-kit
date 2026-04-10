// Listen for secure bridge forwards arriving from background.js
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.type === 'INSTA_EXT_AUTH_SUCCESS') {
    // Pipe securely to standard Next.js Window JS runtime
    window.postMessage(
      {
        type: 'INSTA_AUTH_SUCCESS',
        payload: message.payload,
      },
      '*'
    );
  }
});

// Listen for outgoing polling requests from standard React
window.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CHECK_INSTA_SESSION') {
    // Safely pipe polling command immediately to the backend worker
    chrome.runtime.sendMessage({ type: 'CHECK_SESSION_ROUTINE' });
  }
});
