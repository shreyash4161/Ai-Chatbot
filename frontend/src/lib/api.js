const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

const request = async (endpoint, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : {
            'Content-Type': 'application/json'
          }),
      ...options.headers
    },
    ...options
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || 'Request failed');
  }

  return response.json();
};

export const api = {
  getHealth: () => request('/health'),
  getSystemStatus: () => request('/system-status'),
  getConversations: () => request('/conversations'),
  getConversation: (conversationId) => request(`/conversations/${conversationId}`),
  sendMessage: (payload) =>
    request('/chat', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getMemoryProfile: () => request('/memory-profile'),
  updateMemoryProfile: (payload) =>
    request('/memory-profile', {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  listDocuments: () => request('/documents'),
  uploadDocument: (file) => {
    const formData = new FormData();
    formData.append('document', file);

    return request('/documents', {
      method: 'POST',
      body: formData
    });
  }
};
