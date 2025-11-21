# 🤖 Chat AI Agent Extension

Chrome Extension để trích xuất đoạn hội thoại từ các ô chat trên trình duyệt và gửi đến AI Agent để nhận câu trả lời.

## ✨ Tính năng

- 📥 **Tự động trích xuất**: Tự động phát hiện và trích xuất nội dung chat từ các trang web phổ biến
- 🎯 **Custom Selector**: Hỗ trợ nhập CSS selector tùy chỉnh cho các trang web đặc biệt
- 🚀 **Gửi đến AI**: Gửi nội dung chat đến AI Agent API và nhận phản hồi
- 💾 **Lưu cấu hình**: Lưu trữ API URL và API Key để sử dụng lâu dài
- 🎨 **Giao diện đẹp**: UI hiện đại, thân thiện với người dùng
- ⚡ **Nhanh chóng**: Xử lý và gửi dữ liệu nhanh chóng

## 🚀 Cài đặt

### Cách 1: Cài đặt từ Chrome Web Store (Coming soon)

### Cách 2: Cài đặt thủ công (Developer Mode)

1. **Tải mã nguồn**:
   ```bash
   git clone <repository-url>
   cd chat-ai-agent-extension
   ```

2. **Mở Chrome Extension Manager**:
   - Mở Chrome và truy cập: `chrome://extensions/`
   - Hoặc Menu → More Tools → Extensions

3. **Bật Developer Mode**:
   - Bật toggle "Developer mode" ở góc trên bên phải

4. **Load Extension**:
   - Click "Load unpacked"
   - Chọn thư mục `chat-ai-agent-extension`
   - Extension sẽ xuất hiện trong danh sách

5. **Pin Extension** (Tùy chọn):
   - Click vào icon puzzle piece trên thanh toolbar
   - Click vào pin icon bên cạnh "Chat AI Agent Extension"

## 🎯 Cách sử dụng

### Bước 1: Cấu hình API

1. Click vào icon extension trên thanh toolbar
2. Trong phần "⚙️ Cấu hình API":
   - Nhập **API URL** của AI Agent (vd: `https://api.example.com/chat`)
   - Nhập **API Key** nếu API yêu cầu xác thực
3. Click "💾 Lưu cấu hình"

### Bước 2: Trích xuất hội thoại

1. Mở trang web có ô chat (ChatGPT, Facebook Messenger, WhatsApp Web, v.v.)
2. Click vào icon extension
3. Trong phần "📥 Trích xuất hội thoại":
   - **Để trống CSS Selector** để tự động phát hiện
   - Hoặc **nhập CSS selector** nếu cần chỉ định cụ thể
4. Click "📤 Lấy nội dung chat"

### Bước 3: Gửi đến AI

1. Kiểm tra nội dung đã trích xuất trong phần "💬 Nội dung đã trích xuất"
2. Click "🚀 Gửi đến AI"
3. Xem phản hồi trong phần "🎯 Phản hồi từ AI"

### Tính năng bổ sung

- **Xóa nội dung**: Click "🗑️ Xóa" để làm sạch và bắt đầu lại
- **Right-click menu**: Chọn text bất kỳ → Right-click → "Gửi đoạn chat này đến AI"

## 🔧 API Format

### Request Format

Extension sẽ gửi POST request đến API của bạn với format:

```json
{
  "message": "Toàn bộ nội dung chat dưới dạng text",
  "messages": [
    {
      "index": 1,
      "text": "Nội dung tin nhắn 1",
      "timestamp": "2025-11-20T10:30:00.000Z",
      "selector": ".message"
    },
    {
      "index": 2,
      "text": "Nội dung tin nhắn 2",
      "timestamp": "2025-11-20T10:30:00.000Z",
      "selector": ".message"
    }
  ],
  "timestamp": "2025-11-20T10:30:00.000Z"
}
```

### Response Format

API của bạn có thể trả về một trong các format sau:

```json
{
  "response": "Câu trả lời từ AI"
}
```

Hoặc:

```json
{
  "message": "Câu trả lời từ AI"
}
```

Hoặc:

```json
{
  "text": "Câu trả lời từ AI"
}
```

Hoặc:

```json
{
  "answer": "Câu trả lời từ AI"
}
```

Extension sẽ tự động nhận diện và hiển thị đúng nội dung.

### Headers

Nếu bạn cung cấp API Key, extension sẽ gửi header:

```
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json
```

## 🌐 Các trang web được hỗ trợ

Extension tự động phát hiện chat trên:

- ✅ ChatGPT
- ✅ Facebook Messenger
- ✅ WhatsApp Web
- ✅ Telegram Web
- ✅ Discord
- ✅ Slack
- ✅ Và nhiều trang web khác với các selector phổ biến

### Custom Selector

Nếu trang web của bạn không được tự động phát hiện, bạn có thể nhập CSS selector thủ công, ví dụ:

- `.message-content`
- `div[data-message-id]`
- `.chat-bubble`
- `[role="article"]`

## 📝 Ví dụ API Server (Node.js)

```javascript
const express = require('express');
const app = express();

app.use(express.json());

app.post('/chat', async (req, res) => {
  const { message, messages, timestamp } = req.body;
  
  // Xác thực API Key (nếu cần)
  const apiKey = req.headers.authorization?.replace('Bearer ', '');
  if (apiKey !== 'YOUR_SECRET_KEY') {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Xử lý với AI của bạn
  const aiResponse = await yourAIFunction(message);
  
  res.json({
    response: aiResponse
  });
});

app.listen(3000, () => {
  console.log('AI Agent API running on port 3000');
});
```

## 🐛 Xử lý lỗi

### Không tìm thấy tin nhắn

- Thử refresh trang web
- Nhập CSS selector thủ công
- Kiểm tra Console: F12 → Console tab để xem lỗi

### Không kết nối được với API

- Kiểm tra API URL có đúng không
- Kiểm tra API Key có đúng không
- Kiểm tra CORS settings trên server API
- Kiểm tra network tab trong DevTools

### Extension không hoạt động

- Refresh trang web
- Reload extension: `chrome://extensions/` → Click reload icon
- Kiểm tra Console trong extension popup (F12)

## 🔒 Bảo mật

- API Key được lưu trong Chrome Storage (encrypted)
- Không lưu trữ nội dung chat trên server
- Tất cả dữ liệu chỉ tồn tại trong phiên làm việc
- HTTPS được khuyến nghị cho API endpoint

## 🛠️ Development

### Cấu trúc thư mục

```
chat-ai-agent-extension/
├── manifest.json          # Chrome extension manifest
├── popup.html            # UI của extension popup
├── popup.js              # Logic xử lý UI
├── popup.css             # Styling
├── content.js            # Script chạy trên trang web
├── background.js         # Background service worker
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md            # File này
```

### Chỉnh sửa và test

1. Chỉnh sửa file code
2. Vào `chrome://extensions/`
3. Click reload icon của extension
4. Test lại chức năng

### Debug

- **Content Script**: F12 trên trang web → Console tab
- **Popup**: Right-click extension icon → Inspect popup
- **Background**: `chrome://extensions/` → Background page → Inspect

## 📄 License

MIT License

## 🤝 Đóng góp

Mọi đóng góp đều được hoan nghênh! Vui lòng:

1. Fork repository
2. Tạo branch mới: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Tạo Pull Request

## 📧 Liên hệ

Nếu có câu hỏi hoặc góp ý, vui lòng tạo issue trên GitHub.

---

**Made with ❤️ for better AI interaction**
