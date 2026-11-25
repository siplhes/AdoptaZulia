export type ContentType = 'news' | 'event' | 'social' | 'fundraising'

export interface ContentGeneratorRequest {
  contentType: ContentType
  topic: string
  tone?: string
  keywords?: string[]
  context?: string
}

export interface ContentGeneratorResponse {
  content: string
  contentType: ContentType
}

export const useCerebrasContentGenerator = async (
  request: ContentGeneratorRequest
): Promise<ContentGeneratorResponse> => {
  try {
    const response = await $fetch<ContentGeneratorResponse>('/api/cerebras/content-generator', {
      method: 'POST',
      body: request
    })
    return response
  } catch (error: any) {
    console.error('Error generating content:', error)
    throw error
  }
}
