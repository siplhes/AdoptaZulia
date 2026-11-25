export interface PetPhotoAnalysisRequest {
  description: string
  petData?: {
    type?: string
    breed?: string
    age?: string
    gender?: string
    size?: string
  }
}

export interface PetPhotoAnalysisResponse {
  petType: string
  breed: string
  estimatedAge: string
  size: string
  colorPattern: string
  expression: string
  personalityTraits: string[]
  healthStatus: string
  description: string
}

export const useCerebrasPetPhotoAnalysis = async (request: PetPhotoAnalysisRequest): Promise<{ success: boolean; analysis: PetPhotoAnalysisResponse }> => {
  const response = await $fetch('/api/cerebras/pet-photo-analysis', {
    method: 'POST',
    body: request
  }) as { success: boolean; analysis: PetPhotoAnalysisResponse }
  return response
}
