export interface TranslationRequest {
  text: string
  targetLanguage: string
  sourceLanguage?: string
}

export interface TranslationResponse {
  originalText: string
  translatedText: string
  targetLanguage: string
  sourceLanguage: string
}

export const useCerebrasTranslation = async (
  request: TranslationRequest
): Promise<TranslationResponse> => {
  try {
    const response = await $fetch<TranslationResponse>('/api/cerebras/translation', {
      method: 'POST',
      body: request
    })
    return response
  } catch (error: any) {
    console.error('Error translating text:', error)
    throw error
  }
}
