export type CertificateType = 'adoption' | 'foster' | 'volunteer'

export interface PetCertificateInfo {
  name: string
  type: string
  breed?: string
  age?: string
  gender?: string
}

export interface AdopterCertificateInfo {
  name: string
}

export interface CertificateGeneratorRequest {
  pet: PetCertificateInfo
  adopter: AdopterCertificateInfo
  adoptionDate?: string
  certificateType: CertificateType
}

export interface CertificateGeneratorResponse {
  content: string
  certificateType: CertificateType
  certificateNumber: string
}

export const useCerebrasCertificateGenerator = async (
  request: CertificateGeneratorRequest
): Promise<CertificateGeneratorResponse> => {
  try {
    const response = await $fetch<CertificateGeneratorResponse>('/api/cerebras/certificate-generator', {
      method: 'POST',
      body: request
    })
    return response
  } catch (error: any) {
    console.error('Error generating certificate:', error)
    throw error
  }
}
