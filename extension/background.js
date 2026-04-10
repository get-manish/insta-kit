// Listen for tab updates to see if user successfully logged into Instagram
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('instagram.com')) {
    // Attempt to securely rip the HttpOnly sessionid
    chrome.cookies.get({ url: 'https://www.instagram.com', name: 'sessionid' }, (cookie) => {
      if (cookie && cookie.value) {
        
        chrome.cookies.getAll({ url: 'https://www.instagram.com' }, (cookies) => {
          const authData = {};
          cookies.forEach(c => {
            if (['sessionid', 'ds_user_id', 'csrftoken'].includes(c.name)) {
              authData[c.name] = c.value;
            }
          });
          
          if (authData.sessionid) {
            chrome.tabs.query({ url: "<all_urls>" }, (tabs) => {
              tabs.forEach((localhostTab) => {
                chrome.tabs.sendMessage(localhostTab.id, {
                  type: 'INSTA_EXT_AUTH_SUCCESS',
                  payload: authData
                });
              });
            });
          }
        });

      }
    });
  }
});

// Listen for Pings from the Native Screen attempting Instant-Capture
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CHECK_SESSION_ROUTINE') {
    chrome.cookies.get({ url: 'https://www.instagram.com', name: 'sessionid' }, (cookie) => {
      if (cookie && cookie.value) {
        chrome.cookies.getAll({ url: 'https://www.instagram.com' }, (cookies) => {
          const authData = {};
          cookies.forEach(c => {
            if (['sessionid', 'ds_user_id', 'csrftoken'].includes(c.name)) {
              authData[c.name] = c.value;
            }
          });
          
          if (authData.sessionid && sender.tab) {
             // Silently pass back right to the tab that asked!
             chrome.tabs.sendMessage(sender.tab.id, {
               type: 'INSTA_EXT_AUTH_SUCCESS',
               payload: authData
             });
          }
        });
      }
    });
  }
});
