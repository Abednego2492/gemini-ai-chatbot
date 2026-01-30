const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Store conversation history for API calls
let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to chat and clear input
  appendMessage('user', userMessage);
  input.value = '';
  input.focus();

  // Add user message to conversation history
  conversationHistory.push({
    role: 'user',
    text: userMessage
  });

  // Show "Thinking..." message with a special class to identify it later
  const thinkingMessage = appendMessage('bot', 'Thinking...');
  thinkingMessage.classList.add('thinking-message');

  try {
    // Send POST request to backend API
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        conversation: conversationHistory
      })
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    // Check if we got a valid result
    if (!data.result) {
      throw new Error('No response received from server');
    }

    // Replace "Thinking..." message with actual AI response
    thinkingMessage.textContent = data.result;
    thinkingMessage.classList.remove('thinking-message');

    // Add AI response to conversation history
    conversationHistory.push({
      role: 'model',
      text: data.result
    });

  } catch (error) {
    // Handle errors: show error message instead of "Thinking..."
    const errorMessage = error.message.includes('Failed to fetch')
      ? 'Failed to get response from server.'
      : 'Sorry, no response received.';

    thinkingMessage.textContent = errorMessage;
    thinkingMessage.classList.remove('thinking-message');
    thinkingMessage.classList.add('error-message');

    console.error('Chat API Error:', error);
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
