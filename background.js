// Background service worker
console.log('Chat AI Agent Extension: Background service worker started');

// Lắng nghe khi extension được cài đặt hoặc cập nhật
chrome.runtime.onInstalled.addListener((details) => {
  console.log('Extension installed/updated:', details.reason);
  
  if (details.reason === 'install') {
    // Mở trang hướng dẫn khi cài đặt lần đầu
    console.log('First time installation');
  }

  // Tạo context menu
  chrome.contextMenus.create({
    id: 'extractChatToAI',
    title: 'Gửi đoạn chat này đến AI',
    contexts: ['selection']
  });
});

// Lắng nghe message từ content script hoặc popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Background received message:', request);

  if (request.action === 'callAIApi') {
    // Xử lý gọi API từ background (nếu cần)
    callAIApi(request.data)
      .then(response => sendResponse({ success: true, data: response }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep channel open for async response
  }

  if (request.action === 'getStoredConfig') {
    chrome.storage.sync.get(['apiUrl', 'apiKey'], (result) => {
      sendResponse({ success: true, config: result });
    });
    return true;
  }
});

// Hàm gọi AI API
async function callAIApi(data) {
  try {
    const config = await chrome.storage.sync.get(['apiUrl', 'apiKey']);
    
    if (!config.apiUrl) {
      throw new Error('API URL chưa được cấu hình');
    }

    const headers = {
      'Content-Type': 'application/json'
    };

    if (config.apiKey) {
      headers['Authorization'] = `Bearer ${config.apiKey}`;
    }

    const response = await fetch(config.apiUrl, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error calling AI API:', error);
    throw error;
  }
}

// Xử lý context menu (chuột phải)
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'extractChatToAI' && info.selectionText) {
    // Gửi text đã chọn đến AI
    try {
      const result = await callAIApi({
        message: info.selectionText,
        timestamp: new Date().toISOString()
      });
      
      // Hiển thị notification với kết quả
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'Phản hồi từ AI',
        message: result.response || result.message || 'Đã nhận phản hồi'
      });
    } catch (error) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'Lỗi',
        message: error.message
      });
    }
  }
});
