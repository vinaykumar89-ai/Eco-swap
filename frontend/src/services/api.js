import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export const authAPI = {
  register: (userData) => axios.post(`${API_URL}/register/`, userData),
  login: (userData) => axios.post(`${API_URL}/login/`, userData),
}

export const itemAPI = {
  getFeed: (params = {}) => axios.get(`${API_URL}/swap-feed/`, { params }),
  getInventory: (userId) => axios.get(`${API_URL}/my-inventory/${userId}`),
  listItem: (itemData) => axios.post(`${API_URL}/list-item/`, itemData),
  estimatePrice: (payload) => axios.post(`${API_URL}/estimate-price/`, payload),
}

export const swapAPI = {
  proposeSwap: (swapData) => axios.post(`${API_URL}/propose-swap/`, swapData),
  getMySwaps: (userId) => axios.get(`${API_URL}/my-swaps/${userId}`),
  getSwapHistory: (userId) => axios.get(`${API_URL}/swap-history/${userId}`),
  generateSwapOTP: (swapId) => axios.post(`${API_URL}/generate-swap-otp/${swapId}`, {}),
  verifySwapOTP: (otpData) => axios.post(`${API_URL}/verify-swap-otp/`, otpData),
  rejectSwap: (rejectData) => axios.post(`${API_URL}/reject-swap/`, rejectData),
}

export const messageAPI = {
  getConversations: (userId) => axios.get(`${API_URL}/conversations/${userId}`),
  sendMessage: (msgData) => axios.post(`${API_URL}/send-message/`, msgData),
  getMessages: (userId, peerId) => axios.get(`${API_URL}/messages/${userId}/${peerId}`),
}

export const lostFoundAPI = {
  postLostFound: (postData) => axios.post(`${API_URL}/post-lost-found/`, postData),
  getLostFoundFeed: (params = {}) => axios.get(`${API_URL}/lost-found-feed/`, { params }),
}

export const aiAPI = {
  ask: (message, userId) => axios.post(`${API_URL}/ai/ask-ai/`, { message, user_id: userId }),
}