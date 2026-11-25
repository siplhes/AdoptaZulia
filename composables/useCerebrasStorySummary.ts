export type SummaryType = 'short' | 'medium' | 'social' | 'statistics'

export interface StorySummaryRequest {
  story: string
  summaryType: SummaryType
}

export interface StorySummaryResponse {
  summary?: string
  summaryType: SummaryType
  petType?: string
  adoptionDuration?: string
  keyThemes?: string[]
  emotionalTone?: string
  successFactors?: string[]
  challengesOvercome?: string[]
  impactScore?: number
}

export const useCerebrasStorySummary = async (
  request: StorySummaryRequest
): Promise<StorySummaryResponse> => {
  try {
    const response = await $fetch<StorySummaryResponse>('/api/cerebras/story-summary', {
      method: 'POST',
      body: request
    })
    return response
  } catch (error: any) {
    console.error('Error generating story summary:', error)
    throw error
  }
}
