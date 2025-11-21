// Popup script để xử lý UI và tương tác với content script và API
document.addEventListener('DOMContentLoaded', async () => {
  const apiUrlInput = document.getElementById('apiUrl');
  const apiKeyInput = document.getElementById('apiKey');
  const saveConfigBtn = document.getElementById('saveConfig');
  const extractCustomerBtn = document.getElementById('extractCustomer');
  const extractAllBtn = document.getElementById('extractAll');
  const extractLatestBtn = document.getElementById('extractLatest');
  const sendToAIBtn = document.getElementById('sendToAI');
  const clearContentBtn = document.getElementById('clearContent');
  const chatContentDiv = document.getElementById('chatContent');
  const aiResponseDiv = document.getElementById('aiResponse');
  const statusText = document.getElementById('statusText');
  const loadingSpinner = document.getElementById('loadingSpinner');

  let extractedMessages = [];
  let extractedText = '';

  // Load cấu hình đã lưu
  chrome.storage.sync.get(['apiUrl', 'apiKey'], (result) => {
    if (result.apiUrl) {
      apiUrlInput.value = result.apiUrl;
    }
    if (result.apiKey) {
      apiKeyInput.value = result.apiKey;
    }
  });

  // Hàm cập nhật trạng thái
  function updateStatus(message, isLoading = false) {
    statusText.textContent = message;
    loadingSpinner.style.display = isLoading ? 'block' : 'none';
  }

  // Lưu cấu hình
  saveConfigBtn.addEventListener('click', () => {
    const apiUrl = apiUrlInput.value.trim();
    const apiKey = apiKeyInput.value.trim();

    if (!apiUrl) {
      updateStatus('❌ Vui lòng nhập API URL');
      return;
    }

    chrome.storage.sync.set({ apiUrl, apiKey }, () => {
      updateStatus('✅ Đã lưu cấu hình');
      setTimeout(() => updateStatus('Sẵn sàng'), 2000);
    });
  });

  // Hàm chung để xử lý trích xuất
  async function extractMessages(action, statusMessage) {
    updateStatus(statusMessage, true);

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      const response = await chrome.tabs.sendMessage(tab.id, { action });

      if (response.success) {
        extractedMessages = response.messages;
        extractedText = extractedMessages.map((msg, idx) => 
          `[${idx + 1}] ${msg.text}`
        ).join('\n\n');

        if (extractedMessages.length === 0) {
          chatContentDiv.innerHTML = '<p class="error">❌ Không tìm thấy tin nhắn nào. Thử nhập CSS selector thủ công.</p>';
          sendToAIBtn.disabled = true;
          clearContentBtn.disabled = true;
          updateStatus('Không tìm thấy tin nhắn');
        } else {
          chatContentDiv.innerHTML = `<pre>${escapeHtml(extractedText)}</pre>`;
          sendToAIBtn.disabled = false;
          clearContentBtn.disabled = false;
          updateStatus(`✅ Đã trích xuất ${extractedMessages.length} tin nhắn`, false);
        }
      } else {
        chatContentDiv.innerHTML = `<p class="error">❌ Lỗi: ${response.error}</p>`;
        updateStatus('Lỗi trích xuất');
      }
    } catch (error) {
      console.error('Error:', error);
      chatContentDiv.innerHTML = `<p class="error">❌ Không thể kết nối với trang. Hãy refresh trang và thử lại.</p>`;
      updateStatus('❌ Lỗi kết nối');
    }

    loadingSpinner.style.display = 'none';
  }

  // Lấy tin nhắn của khách hàng
  extractCustomerBtn.addEventListener('click', () => {
    extractMessages('getCustomerMessages', 'Đang lấy tin nhắn khách hàng...');
  });

  // Lấy tất cả tin nhắn
  extractAllBtn.addEventListener('click', () => {
    extractMessages('getAllMessages', 'Đang lấy tất cả tin nhắn...');
  });

  // Lấy tin nhắn gần nhất của khách hàng
  extractLatestBtn.addEventListener('click', () => {
    extractMessages('getLatestCustomerMessage', 'Đang lấy tin nhắn gần nhất...');
  });

  // Gửi đến AI
  sendToAIBtn.addEventListener('click', async () => {
    updateStatus('Đang gửi đến AI...', true);

    try {
      const config = await chrome.storage.sync.get(['apiUrl', 'apiKey']);

      if (!config.apiUrl) {
        updateStatus('❌ Chưa cấu hình API URL');
        loadingSpinner.style.display = 'none';
        return;
      }

      // Tạo request body
      const requestBody = {
        message: extractedText,
        messages: extractedMessages,
        timestamp: new Date().toISOString()
      };

      // Tạo headers
      const headers = {
        'Content-Type': 'application/json'
      };

      if (config.apiKey) {
        headers['Authorization'] = `Bearer ${config.apiKey}`;
      }

      // Gọi API
      const response = await fetch(config.apiUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Hiển thị kết quả
      let aiResponseText = '';
      
      // Xử lý các format phản hồi khác nhau
      if (data.response) {
        aiResponseText = data.response;
      } else if (data.message) {
        aiResponseText = data.message;
      } else if (data.text) {
        aiResponseText = data.text;
      } else if (data.answer) {
        aiResponseText = data.answer;
      } else {
        aiResponseText = JSON.stringify(data, null, 2);
      }

      aiResponseDiv.innerHTML = `<pre>${escapeHtml(aiResponseText)}</pre>`;
      updateStatus('✅ Đã nhận phản hồi từ AI', false);

    } catch (error) {
      console.error('Error calling AI API:', error);
      aiResponseDiv.innerHTML = `<p class="error">❌ Lỗi: ${error.message}</p>`;
      updateStatus('❌ Lỗi gọi API');
    }

    loadingSpinner.style.display = 'none';
  });

  // Xóa nội dung
  clearContentBtn.addEventListener('click', () => {
    extractedMessages = [];
    extractedText = '';
    chatContentDiv.innerHTML = '<p class="placeholder">Nhấn "Lấy nội dung chat" để bắt đầu...</p>';
    aiResponseDiv.innerHTML = '<p class="placeholder">Câu trả lời từ AI sẽ hiển thị ở đây...</p>';
    sendToAIBtn.disabled = true;
    clearContentBtn.disabled = true;
    updateStatus('Đã xóa nội dung');
    setTimeout(() => updateStatus('Sẵn sàng'), 2000);
  });

  // Helper function để escape HTML
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
});
