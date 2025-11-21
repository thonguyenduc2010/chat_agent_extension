// Content script để lấy nội dung chat từ trang web
console.log('Chat AI Agent Extension: Content script loaded');

// Hàm lấy tin nhắn của khách hàng
function getCustomerMessages() {
  const chatMessages = [];
  const customerSelector = '.message-block.customer';
  
  try {
    const elements = document.querySelectorAll(customerSelector);
    elements.forEach((element, index) => {
      const text = element.innerText?.trim() || element.textContent?.trim();
      if (text && text.length > 0) {
        chatMessages.push({
          index: index + 1,
          text: text,
          timestamp: new Date().toISOString(),
          selector: customerSelector
        });
      }
    });
  } catch (e) {
    console.error('Error getting customer messages:', e);
  }

  return chatMessages;
}

// Hàm lấy tất cả tin nhắn
function getAllMessages() {
  const chatMessages = [];
  
  // Danh sách các selector phổ biến cho các ô chat
  const chatSelectors = [
    '.message-block',
    // Các selector chung (fallback)
    '.message', '.chat-message', '.msg', '.chat-msg',
    '[class*="message"]', '[class*="chat"]',
    '[role="article"]', '[role="log"] > div',
    // ChatGPT
    '.group.text-token-text-primary',
    // Facebook Messenger
    '[role="row"]', '.x1n2onr6',
    // WhatsApp Web
    '.message-in', '.message-out',
    // Telegram Web
    '.message',
    // Discord
    '.messageContent-2qWWxC',
    // Slack
    '.c-message__body',
    // Generic
    'div[data-message-id]', 'div[data-message]'
  ];

  // Thử từng selector
  for (const selector of chatSelectors) {
    try {
      const elements = document.querySelectorAll(selector);
      if (elements.length > 0) {
        elements.forEach((element, index) => {
          const text = element.innerText?.trim() || element.textContent?.trim();
          if (text && text.length > 0) {
            chatMessages.push({
              index: index + 1,
              text: text,
              timestamp: new Date().toISOString(),
              selector: selector
            });
          }
        });
        
        if (chatMessages.length > 0) {
          break; // Đã tìm thấy messages, dừng tìm kiếm
        }
      }
    } catch (e) {
      console.error('Error with selector:', selector, e);
    }
  }

  return chatMessages;
}

// Hàm lấy tin nhắn gần nhất của khách hàng
function getLatestCustomerMessage() {
  const customerMessages = getCustomerMessages();
  if (customerMessages.length > 0) {
    return [customerMessages[customerMessages.length - 1]];
  }
  return [];
}

// Hàm lấy nội dung chat từ các selector phổ biến (deprecated, dùng getAllMessages thay thế)
function getChatMessages() {
  return getCustomerMessages();
}

// Hàm lấy toàn bộ văn bản chat
function getAllChatText() {
  const messages = getChatMessages();
  return messages.map(msg => msg.text).join('\n\n');
}

// Lắng nghe message từ popup hoặc background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Content script received message:', request);

  if (request.action === 'getCustomerMessages') {
    try {
      const messages = getCustomerMessages();
      console.log('Found customer messages:', messages.length);
      sendResponse({ success: true, messages: messages });
    } catch (error) {
      console.error('Error getting customer messages:', error);
      sendResponse({ success: false, error: error.message });
    }
    return true;
  }

  if (request.action === 'getAllMessages') {
    try {
      const messages = getAllMessages();
      console.log('Found all messages:', messages.length);
      sendResponse({ success: true, messages: messages });
    } catch (error) {
      console.error('Error getting all messages:', error);
      sendResponse({ success: false, error: error.message });
    }
    return true;
  }

  if (request.action === 'getLatestCustomerMessage') {
    try {
      const messages = getLatestCustomerMessage();
      console.log('Found latest customer message:', messages.length);
      sendResponse({ success: true, messages: messages });
    } catch (error) {
      console.error('Error getting latest customer message:', error);
      sendResponse({ success: false, error: error.message });
    }
    return true;
  }

  if (request.action === 'getChatMessages') {
    try {
      const messages = getChatMessages();
      console.log('Found messages:', messages.length);
      sendResponse({ success: true, messages: messages });
    } catch (error) {
      console.error('Error getting chat messages:', error);
      sendResponse({ success: false, error: error.message });
    }
    return true; // Keep channel open for async response
  }

  if (request.action === 'getAllChatText') {
    try {
      const text = getAllChatText();
      console.log('Chat text length:', text.length);
      sendResponse({ success: true, text: text });
    } catch (error) {
      console.error('Error getting chat text:', error);
      sendResponse({ success: false, error: error.message });
    }
    return true;
  }

  if (request.action === 'extractWithCustomSelector') {
    try {
      const selector = request.selector;
      const elements = document.querySelectorAll(selector);
      const messages = [];
      
      elements.forEach((element, index) => {
        const text = element.innerText?.trim() || element.textContent?.trim();
        if (text && text.length > 0) {
          messages.push({
            index: index + 1,
            text: text,
            timestamp: new Date().toISOString()
          });
        }
      });
      
      sendResponse({ success: true, messages: messages });
    } catch (error) {
      sendResponse({ success: false, error: error.message });
    }
    return true;
  }
});

// Thông báo rằng content script đã sẵn sàng
window.addEventListener('load', () => {
  console.log('Page loaded, Chat AI Agent Extension ready');
});
