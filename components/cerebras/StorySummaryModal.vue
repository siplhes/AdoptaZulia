<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-2xl font-bold text-emerald-900">Resumen de Historias de Adopción</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form @submit.prevent="generateSummary" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Historia de adopción</label>
          <textarea v-model="form.story" rows="6" required placeholder="Pega aquí la historia de adopción que quieres resumir..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"></textarea>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Tipo de resumen</label>
          <select v-model="form.summaryType" required class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none">
            <option value="short">Resumen breve (máximo 100 palabras)</option>
            <option value="medium">Resumen detallado (150-250 palabras)</option>
            <option value="social">Para redes sociales (máximo 150 caracteres)</option>
            <option value="statistics">Análisis estadístico</option>
          </select>
        </div>

        <LoadingButton :loading="loading" type="submit" variant="primary" class="w-full">
          Generar Resumen
        </LoadingButton>
      </form>

      <div v-if="result" class="mt-6 rounded-lg bg-emerald-50 p-4">
        <h3 class="mb-2 font-semibold text-emerald-900">Resultado:</h3>
        
        <div v-if="form.summaryType === 'statistics'" class="space-y-3">
          <div class="grid grid-cols-2 gap-4">
            <div class="rounded-lg bg-white p-3 shadow-sm">
              <span class="text-sm text-gray-600">Tipo de mascota:</span>
              <p class="font-semibold text-emerald-900">{{ result.petType }}</p>
            </div>
            <div class="rounded-lg bg-white p-3 shadow-sm">
              <span class="text-sm text-gray-600">Duración del proceso:</span>
              <p class="font-semibold text-emerald-900">{{ result.adoptionDuration }}</p>
            </div>
          </div>
          
          <div class="rounded-lg bg-white p-3 shadow-sm">
            <span class="text-sm text-gray-600">Tono emocional:</span>
            <p class="font-semibold text-emerald-900">{{ result.emotionalTone }}</p>
          </div>

          <div class="rounded-lg bg-white p-3 shadow-sm">
            <span class="text-sm text-gray-600">Puntaje de impacto:</span>
            <div class="mt-2 h-2 rounded-full bg-gray-200">
              <div :style="{ width: result.impactScore + '%' }" class="h-2 rounded-full bg-emerald-600"></div>
            </div>
            <p class="mt-1 font-semibold text-emerald-900">{{ result.impactScore }}/100</p>
          </div>

          <div v-if="result.keyThemes?.length" class="rounded-lg bg-white p-3 shadow-sm">
            <span class="text-sm text-gray-600">Temas clave:</span>
            <div class="mt-2 flex flex-wrap gap-2">
              <span v-for="theme in result.keyThemes" :key="theme" class="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-800">
                {{ theme }}
              </span>
            </div>
          </div>

          <div v-if="result.successFactors?.length" class="rounded-lg bg-green-50 p-3">
            <span class="text-sm font-medium text-green-800">Factores de éxito:</span>
            <ul class="mt-2 list-inside list-disc text-sm text-green-700">
              <li v-for="factor in result.successFactors" :key="factor">{{ factor }}</li>
            </ul>
          </div>

          <div v-if="result.challengesOvercome?.length" class="rounded-lg bg-blue-50 p-3">
            <span class="text-sm font-medium text-blue-800">Desafíos superados:</span>
            <ul class="mt-2 list-inside list-disc text-sm text-blue-700">
              <li v-for="challenge in result.challengesOvercome" :key="challenge">{{ challenge }}</li>
            </ul>
          </div>
        </div>

        <div v-else class="whitespace-pre-wrap rounded-lg bg-white p-4 text-gray-700 shadow-sm">
          {{ result.summary }}
        </div>

        <button @click="copyToClipboard" class="mt-3 rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
          Copiar Resumen
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import LoadingButton from '~/components/ui/LoadingButton.vue'

const emit = defineEmits(['close'])

const form = ref({
  story: '',
  summaryType: 'short'
})

const loading = ref(false)
const result = ref(null)

const generateSummary = async () => {
  loading.value = true
  try {
    const response = await useCerebrasStorySummary(form.value)
    result.value = response
  } catch (error) {
    console.error('Error generating story summary:', error)
    alert('Error al generar el resumen. Por favor intenta nuevamente.')
  } finally {
    loading.value = false
  }
}

const copyToClipboard = async () => {
  const textToCopy = form.value.summaryType === 'statistics' 
    ? JSON.stringify(result.value, null, 2)
    : result.value.summary
  
  if (textToCopy) {
    await navigator.clipboard.writeText(textToCopy)
    alert('¡Resumen copiado al portapapeles!')
  }
}
</script>
