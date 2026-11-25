<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-2xl font-bold text-emerald-900">Generador de Contenido</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form @submit.prevent="generateContent" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Tipo de contenido</label>
          <select v-model="form.contentType" required class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none">
            <option value="news">Noticia para blog</option>
            <option value="event">Descripción de evento</option>
            <option value="social">Post para redes sociales</option>
            <option value="fundraising">Campaña de fundraising</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Tema</label>
          <input v-model="form.topic" type="text" required placeholder="Ej: Evento de adopción, campaña de vacunación..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Tono</label>
          <input v-model="form.tone" type="text" placeholder="Ej: emotivo, profesional, entusiasta..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Palabras clave (separadas por coma)</label>
          <input v-model="keywordsInput" type="text" placeholder="Ej: adopción, comunidad, amor..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Contexto adicional (opcional)</label>
          <textarea v-model="form.context" rows="3" placeholder="Información adicional para personalizar el contenido..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"></textarea>
        </div>

        <LoadingButton :loading="loading" type="submit" variant="primary" class="w-full">
          Generar Contenido
        </LoadingButton>
      </form>

      <div v-if="result" class="mt-6 rounded-lg bg-emerald-50 p-4">
        <h3 class="mb-2 font-semibold text-emerald-900">Contenido Generado:</h3>
        <div class="whitespace-pre-wrap text-gray-700">{{ result.content }}</div>
        <button @click="copyToClipboard" class="mt-3 rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
          Copiar al portapapeles
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import LoadingButton from '~/components/ui/LoadingButton.vue'

const emit = defineEmits(['close'])

const form = ref({
  contentType: 'news',
  topic: '',
  tone: '',
  keywords: [],
  context: ''
})

const keywordsInput = ref('')
const loading = ref(false)
const result = ref(null)

watch(keywordsInput, (newVal) => {
  form.value.keywords = newVal.split(',').map(k => k.trim()).filter(k => k)
})

const generateContent = async () => {
  loading.value = true
  try {
    const response = await useCerebrasContentGenerator(form.value)
    result.value = response
  } catch (error) {
    console.error('Error generating content:', error)
    alert('Error al generar contenido. Por favor intenta nuevamente.')
  } finally {
    loading.value = false
  }
}

const copyToClipboard = async () => {
  if (result.value) {
    await navigator.clipboard.writeText(result.value.content)
    alert('¡Copiado al portapapeles!')
  }
}
</script>
