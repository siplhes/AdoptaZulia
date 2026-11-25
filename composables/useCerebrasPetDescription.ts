export interface PetDescriptionRequest {
  name: string
  type: string
  breed?: string
  age?: string
  gender?: string
  size?: string
  traits?: string[]
  healthStatus?: number
  idealFor?: string[]
}

export interface PetDescriptionResponse {
  description: string
}

export const useCerebrasPetDescription = async (
  petData: PetDescriptionRequest
): Promise<PetDescriptionResponse> => {
  try {
    const response = await $fetch<PetDescriptionResponse>('/api/cerebras/pet-description', {
      method: 'POST',
      body: petData
    })
    return response
  } catch (error: any) {
    console.error('Error generating pet description:', error)
    throw error
  }
}
