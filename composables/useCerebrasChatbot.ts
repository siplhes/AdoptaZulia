export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface ChatbotRequest {
  question: string
  conversationHistory?: ChatMessage[]
}

export interface ChatbotResponse {
  answer: string
}

export const useCerebrasChatbot = async (
  request: ChatbotRequest
): Promise<ChatbotResponse> => {
  try {
    const response = await $fetch<ChatbotResponse>('/api/cerebras/chatbot', {
      method: 'POST',
      body: request
    })
    return response
  } catch (error: any) {
    console.error('Error calling chatbot:', error)
    throw error
  }
}
