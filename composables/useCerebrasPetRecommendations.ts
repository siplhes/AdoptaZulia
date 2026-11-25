export interface UserPreferences {
  type?: string
  size?: string
  age?: string
  gender?: string
  housing?: string
  experience?: string
  timeAvailable?: string
  hasChildren?: boolean
  hasOtherPets?: boolean
}

export interface PetRecommendation {
  petName: string
  reason: string
  matchScore: number
}

export interface PetRecommendationsResponse {
  recommendations: PetRecommendation[]
  summary: string
}

export const useCerebrasPetRecommendations = async (
  preferences: UserPreferences,
  availablePets: any[]
): Promise<PetRecommendationsResponse> => {
  try {
    const response = await $fetch<PetRecommendationsResponse>('/api/cerebras/pet-recommendations', {
      method: 'POST',
      body: { preferences, availablePets }
    })
    return response
  } catch (error: any) {
    console.error('Error generating pet recommendations:', error)
    throw error
  }
}
