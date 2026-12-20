import api from "./axios";

export const sendMessage = async (message, conversationId) => {
  const response = await api.post(`/chat`, {
    message,
    conversationId,
  });

  return response.data;
};
