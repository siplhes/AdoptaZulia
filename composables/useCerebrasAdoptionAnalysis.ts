export interface AdoptionRequest {
  name?: string
  email?: string
  phone?: string
  housingType?: string
  hasYard?: boolean
  hasOtherPets?: boolean
  hasChildren?: boolean
  experience?: string
  timeAvailable?: string
  reason?: string
  references?: string
}

export interface PetInfo {
  name?: string
  type?: string
  breed?: string
  age?: string
  traits?: string[]
  adoptionRequirements?: string
}

export interface AdoptionAnalysisResponse {
  riskLevel: 'bajo' | 'medio' | 'alto'
  riskFactors: string[]
  positiveFactors: string[]
  recommendations: string[]
  additionalQuestions: string[]
  approvalScore: number
  summary: string
}

export const useCerebrasAdoptionAnalysis = async (
  adoptionRequest: AdoptionRequest,
  petInfo: PetInfo
): Promise<AdoptionAnalysisResponse> => {
  try {
    const response = await $fetch<AdoptionAnalysisResponse>('/api/cerebras/adoption-analysis', {
      method: 'POST',
      body: { adoptionRequest, petInfo }
    })
    return response
  } catch (error: any) {
    console.error('Error analyzing adoption request:', error)
    throw error
  }
}
