<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-2xl font-bold text-emerald-900">Traducción de Contenido</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form @submit.prevent="translateText" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Texto a traducir</label>
          <textarea v-model="form.text" rows="5" required placeholder="Escribe el texto que quieres traducir..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"></textarea>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Idioma de origen (opcional)</label>
            <input v-model="form.sourceLanguage" type="text" placeholder="Ej: español, inglés..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Idioma de destino</label>
            <input v-model="form.targetLanguage" type="text" required placeholder="Ej: inglés, portugués, francés..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
        </div>

        <LoadingButton :loading="loading" type="submit" variant="primary" class="w-full">
          Traducir
        </LoadingButton>
      </form>

      <div v-if="result" class="mt-6 rounded-lg bg-emerald-50 p-4">
        <h3 class="mb-2 font-semibold text-emerald-900">Traducción:</h3>
        <div class="mb-4 whitespace-pre-wrap rounded-lg bg-white p-4 text-gray-700 shadow-sm">
          {{ result.translatedText }}
        </div>
        <div class="flex items-center justify-between text-sm text-gray-600">
          <span>De: {{ result.sourceLanguage }}</span>
          <span>A: {{ result.targetLanguage }}</span>
        </div>
        <button @click="copyToClipboard" class="mt-3 rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
          Copiar Traducción
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import LoadingButton from '~/components/ui/LoadingButton.vue'

const emit = defineEmits(['close'])

const form = ref({
  text: '',
  targetLanguage: '',
  sourceLanguage: ''
})

const loading = ref(false)
const result = ref(null)

const translateText = async () => {
  loading.value = true
  try {
    const response = await useCerebrasTranslation(form.value)
    result.value = response
  } catch (error) {
    console.error('Error translating text:', error)
    alert('Error al traducir el texto. Por favor intenta nuevamente.')
  } finally {
    loading.value = false
  }
}

const copyToClipboard = async () => {
  if (result.value) {
    await navigator.clipboard.writeText(result.value.translatedText)
    alert('¡Traducción copiada al portapapeles!')
  }
}
</script>
