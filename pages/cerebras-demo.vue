<template>
  <div class="min-h-screen bg-[#FEFFFA] py-16">
    <div class="container mx-auto max-w-6xl px-4">
      <!-- Header -->
      <div class="mb-12 text-center">
        <h1 class="font-serif text-4xl font-bold text-emerald-900 md:text-5xl">
          Demo Cerebras AI
        </h1>
        <p class="mt-4 text-lg text-emerald-800/60">
          Prueba todas las funcionalidades de IA de AdoptaZulia
        </p>
      </div>

      <!-- Grid de funcionalidades -->
      <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <!-- Generador de descripción -->
        <div class="rounded-lg border border-emerald-200 bg-white p-6 shadow-sm">
          <div class="mb-4 flex items-center gap-3">
            <div class="rounded-full bg-emerald-100 p-2">
              <svg class="h-6 w-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <h3 class="font-semibold text-emerald-900">Generador de Descripción</h3>
          </div>
          <p class="mb-4 text-sm text-gray-600">Genera descripciones detalladas a partir de texto</p>
          <LoadingButton @click="openPetPhotoAnalysisModal" variant="primary">
            Probar
          </LoadingButton>
        </div>

        <!-- Descripción de mascotas -->
        <div class="rounded-lg border border-emerald-200 bg-white p-6 shadow-sm">
          <div class="mb-4 flex items-center gap-3">
            <div class="rounded-full bg-emerald-100 p-2">
              <svg class="h-6 w-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <h3 class="font-semibold text-emerald-900">Descripción de Mascotas</h3>
          </div>
          <p class="mb-4 text-sm text-gray-600">Genera descripciones atractivas para mascotas</p>
          <LoadingButton @click="openPetDescriptionModal" variant="primary">
            Probar
          </LoadingButton>
        </div>

        <!-- Chatbot -->
        <div class="rounded-lg border border-emerald-200 bg-white p-6 shadow-sm">
          <div class="mb-4 flex items-center gap-3">
            <div class="rounded-full bg-emerald-100 p-2">
              <svg class="h-6 w-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <h3 class="font-semibold text-emerald-900">Chatbot</h3>
          </div>
          <p class="mb-4 text-sm text-gray-600">Asistente para preguntas frecuentes</p>
          <LoadingButton @click="openChatbotModal" variant="primary">
            Probar
          </LoadingButton>
        </div>

        <!-- Recomendaciones -->
        <div class="rounded-lg border border-emerald-200 bg-white p-6 shadow-sm">
          <div class="mb-4 flex items-center gap-3">
            <div class="rounded-full bg-emerald-100 p-2">
              <svg class="h-6 w-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 class="font-semibold text-emerald-900">Recomendaciones</h3>
          </div>
          <p class="mb-4 text-sm text-gray-600">Sugiere mascotas según preferencias</p>
          <LoadingButton @click="openRecommendationsModal" variant="primary">
            Probar
          </LoadingButton>
        </div>

        <!-- Generador de contenido -->
        <div class="rounded-lg border border-emerald-200 bg-white p-6 shadow-sm">
          <div class="mb-4 flex items-center gap-3">
            <div class="rounded-full bg-emerald-100 p-2">
              <svg class="h-6 w-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <h3 class="font-semibold text-emerald-900">Generador de Contenido</h3>
          </div>
          <p class="mb-4 text-sm text-gray-600">Crea contenido para noticias y eventos</p>
          <LoadingButton @click="openContentGeneratorModal" variant="primary">
            Probar
          </LoadingButton>
        </div>

        <!-- Análisis de adopción -->
        <div class="rounded-lg border border-emerald-200 bg-white p-6 shadow-sm">
          <div class="mb-4 flex items-center gap-3">
            <div class="rounded-full bg-emerald-100 p-2">
              <svg class="h-6 w-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 class="font-semibold text-emerald-900">Análisis de Adopción</h3>
          </div>
          <p class="mb-4 text-sm text-gray-600">Evalúa solicitudes de adopción</p>
          <LoadingButton @click="openAdoptionAnalysisModal" variant="primary">
            Probar
          </LoadingButton>
        </div>

        <!-- Certificados -->
        <div class="rounded-lg border border-emerald-200 bg-white p-6 shadow-sm">
          <div class="mb-4 flex items-center gap-3">
            <div class="rounded-full bg-emerald-100 p-2">
              <svg class="h-6 w-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
            </div>
            <h3 class="font-semibold text-emerald-900">Certificados</h3>
          </div>
          <p class="mb-4 text-sm text-gray-600">Genera certificados de adopción</p>
          <LoadingButton @click="openCertificateModal" variant="primary">
            Probar
          </LoadingButton>
        </div>

        <!-- Traducción -->
        <div class="rounded-lg border border-emerald-200 bg-white p-6 shadow-sm">
          <div class="mb-4 flex items-center gap-3">
            <div class="rounded-full bg-emerald-100 p-2">
              <svg class="h-6 w-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
              </svg>
            </div>
            <h3 class="font-semibold text-emerald-900">Traducción</h3>
          </div>
          <p class="mb-4 text-sm text-gray-600">Traduce contenido a otros idiomas</p>
          <LoadingButton @click="openTranslationModal" variant="primary">
            Probar
          </LoadingButton>
        </div>

        <!-- Resumen de historias -->
        <div class="rounded-lg border border-emerald-200 bg-white p-6 shadow-sm">
          <div class="mb-4 flex items-center gap-3">
            <div class="rounded-full bg-emerald-100 p-2">
              <svg class="h-6 w-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 class="font-semibold text-emerald-900">Resumen de Historias</h3>
          </div>
          <p class="mb-4 text-sm text-gray-600">Resume historias de adopción</p>
          <LoadingButton @click="openStorySummaryModal" variant="primary">
            Probar
          </LoadingButton>
        </div>
      </div>

      <!-- Modals -->
      <PetPhotoAnalysisModal v-if="showPetPhotoAnalysisModal" @close="showPetPhotoAnalysisModal = false" />
      <PetDescriptionModal v-if="showPetDescriptionModal" @close="showPetDescriptionModal = false" />
      <ChatbotModal v-if="showChatbotModal" @close="showChatbotModal = false" />
      <RecommendationsModal v-if="showRecommendationsModal" @close="showRecommendationsModal = false" />
      <ContentGeneratorModal v-if="showContentGeneratorModal" @close="showContentGeneratorModal = false" />
      <AdoptionAnalysisModal v-if="showAdoptionAnalysisModal" @close="showAdoptionAnalysisModal = false" />
      <CertificateModal v-if="showCertificateModal" @close="showCertificateModal = false" />
      <TranslationModal v-if="showTranslationModal" @close="showTranslationModal = false" />
      <StorySummaryModal v-if="showStorySummaryModal" @close="showStorySummaryModal = false" />
    </div>
  </div>
</template>

<script setup>
import LoadingButton from '~/components/ui/LoadingButton.vue'
import PetDescriptionModal from '~/components/cerebras/PetDescriptionModal.vue'
import ChatbotModal from '~/components/cerebras/ChatbotModal.vue'
import RecommendationsModal from '~/components/cerebras/RecommendationsModal.vue'
import ContentGeneratorModal from '~/components/cerebras/ContentGeneratorModal.vue'
import AdoptionAnalysisModal from '~/components/cerebras/AdoptionAnalysisModal.vue'
import CertificateModal from '~/components/cerebras/CertificateModal.vue'
import TranslationModal from '~/components/cerebras/TranslationModal.vue'
import StorySummaryModal from '~/components/cerebras/StorySummaryModal.vue'
import PetPhotoAnalysisModal from '~/components/cerebras/PetPhotoAnalysisModal.vue'

definePageMeta({ layout: 'default' })
useHead({ title: 'Demo Cerebras AI | Adopta Zulia' })

const showPetDescriptionModal = ref(false)
const showChatbotModal = ref(false)
const showRecommendationsModal = ref(false)
const showContentGeneratorModal = ref(false)
const showAdoptionAnalysisModal = ref(false)
const showCertificateModal = ref(false)
const showTranslationModal = ref(false)
const showStorySummaryModal = ref(false)
const showPetPhotoAnalysisModal = ref(false)

const openPetDescriptionModal = () => { showPetDescriptionModal.value = true }
const openChatbotModal = () => { showChatbotModal.value = true }
const openRecommendationsModal = () => { showRecommendationsModal.value = true }
const openContentGeneratorModal = () => { showContentGeneratorModal.value = true }
const openAdoptionAnalysisModal = () => { showAdoptionAnalysisModal.value = true }
const openCertificateModal = () => { showCertificateModal.value = true }
const openTranslationModal = () => { showTranslationModal.value = true }
const openStorySummaryModal = () => { showStorySummaryModal.value = true }
const openPetPhotoAnalysisModal = () => { showPetPhotoAnalysisModal.value = true }
</script>
