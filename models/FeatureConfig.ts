/**
 * Configuración de características del sistema
 * Permite activar/desactivar funcionalidades específicas
 */
export interface FeatureConfig {
  id?: string
  comments: boolean
  imageGeneration: boolean
  adoption: boolean
  instagramAutoPublish: boolean
  aiDescription: boolean
  aiChatbot: boolean
  aiRecommendations: boolean
  aiContentGenerator: boolean
  aiAdoptionAnalysis: boolean
  aiCertificateGenerator: boolean
  aiTranslation: boolean
  aiStorySummary: boolean
  createdAt?: number
  updatedAt?: number
}

export const DEFAULT_FEATURES: FeatureConfig = {
  comments: false,
  imageGeneration: true,
  adoption: true,
  instagramAutoPublish: false,
  aiDescription: false,
  aiChatbot: false,
  aiRecommendations: false,
  aiContentGenerator: false,
  aiAdoptionAnalysis: false,
  aiCertificateGenerator: false,
  aiTranslation: false,
  aiStorySummary: false,
}
