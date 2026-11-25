<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-2xl font-bold text-emerald-900">Generador de Descripción de Mascota</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Input Section -->
      <div v-if="!result" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Describe la mascota</label>
          <textarea
            v-model="description"
            rows="5"
            required
            placeholder="Describe la mascota: color, tamaño, personalidad, expresión, estado de salud aparente..."
            class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
          ></textarea>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Tipo (opcional)</label>
            <input v-model="petData.type" type="text" placeholder="Perro, gato, ave..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Raza (opcional)</label>
            <input v-model="petData.breed" type="text" placeholder="Labrador, Siamés..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Edad (opcional)</label>
            <input v-model="petData.age" type="text" placeholder="Cachorro, 2 años..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Género (opcional)</label>
            <select v-model="petData.gender" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none">
              <option value="">Seleccionar</option>
              <option value="macho">Macho</option>
              <option value="hembra">Hembra</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Tamaño (opcional)</label>
            <select v-model="petData.size" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none">
              <option value="">Seleccionar</option>
              <option value="pequeño">Pequeño</option>
              <option value="mediano">Mediano</option>
              <option value="grande">Grande</option>
            </select>
          </div>
        </div>

        <LoadingButton
          :loading="loading"
          :disabled="!description"
          @click="analyzeDescription"
          variant="primary"
          class="w-full"
        >
          Generar Descripción
        </LoadingButton>
      </div>

      <!-- Results Section -->
      <div v-if="result" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div class="rounded-lg bg-emerald-50 p-4">
            <span class="text-sm text-gray-600">Tipo de mascota:</span>
            <p class="font-semibold text-emerald-900">{{ result.analysis.petType }}</p>
          </div>
          <div class="rounded-lg bg-emerald-50 p-4">
            <span class="text-sm text-gray-600">Raza aproximada:</span>
            <p class="font-semibold text-emerald-900">{{ result.analysis.breed }}</p>
          </div>
          <div class="rounded-lg bg-emerald-50 p-4">
            <span class="text-sm text-gray-600">Edad estimada:</span>
            <p class="font-semibold text-emerald-900">{{ result.analysis.estimatedAge }}</p>
          </div>
          <div class="rounded-lg bg-emerald-50 p-4">
            <span class="text-sm text-gray-600">Tamaño:</span>
            <p class="font-semibold text-emerald-900">{{ result.analysis.size }}</p>
          </div>
        </div>

        <div class="rounded-lg bg-emerald-50 p-4">
          <span class="text-sm text-gray-600">Color y patrón:</span>
          <p class="font-semibold text-emerald-900">{{ result.analysis.colorPattern }}</p>
        </div>

        <div class="rounded-lg bg-emerald-50 p-4">
          <span class="text-sm text-gray-600">Expresión:</span>
          <p class="font-semibold text-emerald-900">{{ result.analysis.expression }}</p>
        </div>

        <div v-if="result.analysis.personalityTraits?.length" class="rounded-lg bg-emerald-50 p-4">
          <span class="text-sm text-gray-600">Rasgos de personalidad:</span>
          <div class="mt-2 flex flex-wrap gap-2">
            <span
              v-for="trait in result.analysis.personalityTraits"
              :key="trait"
              class="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-800"
            >
              {{ trait }}
            </span>
          </div>
        </div>

        <div class="rounded-lg bg-emerald-50 p-4">
          <span class="text-sm text-gray-600">Estado de salud aparente:</span>
          <p class="font-semibold text-emerald-900">{{ result.analysis.healthStatus }}</p>
        </div>

        <div class="rounded-lg bg-emerald-50 p-4">
          <span class="text-sm text-gray-600">Descripción para adopción:</span>
          <p class="mt-2 text-gray-700">{{ result.analysis.description }}</p>
        </div>

        <div class="flex gap-2">
          <button
            @click="useDescription"
            class="flex-1 rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
          >
            Usar Descripción
          </button>
          <button
            @click="copyDescription"
            class="flex-1 rounded-md bg-gray-600 px-4 py-2 text-white hover:bg-gray-700"
          >
            Copiar
          </button>
          <button
            @click="reset"
            class="flex-1 rounded-md bg-gray-400 px-4 py-2 text-white hover:bg-gray-500"
          >
            Generar Otra
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import LoadingButton from '~/components/ui/LoadingButton.vue'

const props = defineProps({
  initialData: {
    type: Object,
    default: () => ({
      type: '',
      breed: '',
      age: '',
      gender: '',
      size: '',
      description: ''
    })
  }
})

const emit = defineEmits(['close', 'description-generated'])

const description = ref(props.initialData?.description || '')
const petData = ref({
  type: props.initialData?.type || '',
  breed: props.initialData?.breed || '',
  age: props.initialData?.age || '',
  gender: props.initialData?.gender || '',
  size: props.initialData?.size || ''
})
const loading = ref(false)
const result = ref(null)

const analyzeDescription = async () => {
  if (!description.value) return

  loading.value = true
  try {
    const response = await useCerebrasPetPhotoAnalysis({
      description: description.value,
      petData: petData.value
    })
    result.value = response
  } catch (error) {
    console.error('Error analyzing description:', error)
    alert('Error al generar la descripción. Por favor intenta nuevamente.')
  } finally {
    loading.value = false
  }
}

const useDescription = () => {
  if (result.value?.analysis?.description) {
    emit('description-generated', result.value.analysis)
    emit('close')
  }
}

const copyDescription = async () => {
  if (result.value?.analysis?.description) {
    await navigator.clipboard.writeText(result.value.analysis.description)
    alert('¡Descripción copiada al portapapeles!')
  }
}

const reset = () => {
  result.value = null
  description.value = ''
  petData.value = {
    type: '',
    breed: '',
    age: '',
    gender: '',
    size: ''
  }
}
</script>
