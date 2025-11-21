# Ví dụ API Server đơn giản cho Chat AI Agent Extension

## Node.js + Express Example

```javascript
// server.js
const express = require('express');
const cors = require('cors');
const app = express();

// Enable CORS cho Chrome Extension
app.use(cors({
  origin: '*',
  methods: ['POST', 'GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Mock AI response function
async function getAIResponse(message) {
  // TODO: Tích hợp với AI service thực tế của bạn
  // Ví dụ: OpenAI, Claude, Gemini, hoặc model tự host
  
  // Mock response
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return `Tôi đã nhận được tin nhắn: "${message.substring(0, 100)}...". Đây là phản hồi từ AI!`;
}

// Main endpoint
app.post('/chat', async (req, res) => {
  try {
    const { message, messages, timestamp } = req.body;
    
    // Xác thực API Key (optional)
    const apiKey = req.headers.authorization?.replace('Bearer ', '');
    const EXPECTED_API_KEY = process.env.API_KEY || 'your-secret-key';
    
    if (apiKey && apiKey !== EXPECTED_API_KEY) {
      return res.status(401).json({ error: 'Invalid API key' });
    }
    
    console.log('Received message:', message?.substring(0, 100));
    console.log('Number of messages:', messages?.length);
    
    // Gọi AI function
    const aiResponse = await getAIResponse(message);
    
    // Trả về response
    res.json({
      response: aiResponse,
      timestamp: new Date().toISOString(),
      messageCount: messages?.length || 0
    });
    
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AI Agent API running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Chat endpoint: http://localhost:${PORT}/chat`);
});
```

## Python + Flask Example

```python
# server.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import time
from datetime import datetime

app = Flask(__name__)
CORS(app)  # Enable CORS for Chrome Extension

def get_ai_response(message):
    """
    TODO: Tích hợp với AI service thực tế
    Ví dụ: OpenAI API, Anthropic Claude, Google Gemini, etc.
    """
    # Mock response
    time.sleep(1)
    return f"Tôi đã nhận được tin nhắn: \"{message[:100]}...\". Đây là phản hồi từ AI!"

@app.route('/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json()
        message = data.get('message', '')
        messages = data.get('messages', [])
        timestamp = data.get('timestamp', '')
        
        # Xác thực API Key (optional)
        api_key = request.headers.get('Authorization', '').replace('Bearer ', '')
        expected_key = 'your-secret-key'  # Đổi thành key của bạn
        
        if api_key and api_key != expected_key:
            return jsonify({'error': 'Invalid API key'}), 401
        
        print(f"Received message: {message[:100]}")
        print(f"Number of messages: {len(messages)}")
        
        # Gọi AI function
        ai_response = get_ai_response(message)
        
        return jsonify({
            'response': ai_response,
            'timestamp': datetime.now().isoformat(),
            'messageCount': len(messages)
        })
        
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({
            'error': 'Internal server error',
            'message': str(e)
        }), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'OK',
        'timestamp': datetime.now().isoformat()
    })

if __name__ == '__main__':
    PORT = 3000
    print(f"AI Agent API running on http://localhost:{PORT}")
    print(f"Health check: http://localhost:{PORT}/health")
    print(f"Chat endpoint: http://localhost:{PORT}/chat")
    app.run(host='0.0.0.0', port=PORT, debug=True)
```

## Cài đặt và chạy

### Node.js version

```bash
# Cài đặt dependencies
npm init -y
npm install express cors

# Chạy server
node server.js
```

### Python version

```bash
# Cài đặt dependencies
pip install flask flask-cors

# Chạy server
python server.py
```

## Test API

```bash
# Test với curl
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-secret-key" \
  -d '{
    "message": "Hello AI",
    "messages": [
      {"index": 1, "text": "Hello AI", "timestamp": "2025-11-20T10:00:00Z"}
    ],
    "timestamp": "2025-11-20T10:00:00Z"
  }'
```

## Tích hợp AI thực tế

### OpenAI Example (Node.js)

```javascript
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function getAIResponse(message) {
  const completion = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [
      { role: "system", content: "You are a helpful assistant." },
      { role: "user", content: message }
    ]
  });
  
  return completion.choices[0].message.content;
}
```

### OpenAI Example (Python)

```python
import openai
import os

openai.api_key = os.getenv('OPENAI_API_KEY')

def get_ai_response(message):
    response = openai.ChatCompletion.create(
        model="gpt-4",
        messages=[
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": message}
        ]
    )
    
    return response.choices[0].message.content
```

## Production Considerations

1. **Security**:
   - Sử dụng HTTPS trong production
   - Implement proper API key validation
   - Rate limiting để tránh abuse
   - Input validation và sanitization

2. **Performance**:
   - Caching responses
   - Queue system cho requests
   - Load balancing

3. **Monitoring**:
   - Logging
   - Error tracking (Sentry, etc.)
   - Performance metrics

4. **Deployment**:
   - Deploy trên cloud: AWS, Google Cloud, Azure
   - Sử dụng Docker container
   - CI/CD pipeline
