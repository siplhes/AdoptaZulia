<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-2xl font-bold text-emerald-900">Análisis de Solicitud de Adopción</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form @submit.prevent="analyzeRequest" class="space-y-4">
        <h3 class="font-semibold text-emerald-900">Información del Solicitante</h3>
        
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Nombre</label>
            <input v-model="adoptionRequest.name" type="text" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Email</label>
            <input v-model="adoptionRequest.email" type="email" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Teléfono</label>
          <input v-model="adoptionRequest.phone" type="tel" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Tipo de vivienda</label>
          <input v-model="adoptionRequest.housingType" type="text" placeholder="Apartamento, casa con patio..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div class="flex gap-4">
          <label class="flex items-center">
            <input v-model="adoptionRequest.hasYard" type="checkbox" class="mr-2" />
            <span class="text-sm text-gray-700">Tiene patio/jardín</span>
          </label>
          <label class="flex items-center">
            <input v-model="adoptionRequest.hasOtherPets" type="checkbox" class="mr-2" />
            <span class="text-sm text-gray-700">Tiene otras mascotas</span>
          </label>
          <label class="flex items-center">
            <input v-model="adoptionRequest.hasChildren" type="checkbox" class="mr-2" />
            <span class="text-sm text-gray-700">Tiene niños</span>
          </label>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Experiencia con mascotas</label>
          <input v-model="adoptionRequest.experience" type="text" placeholder="Principiante, intermedio, experto..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Tiempo disponible</label>
          <input v-model="adoptionRequest.timeAvailable" type="text" placeholder="Poco, moderado, mucho..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Motivo de adopción</label>
          <textarea v-model="adoptionRequest.reason" rows="3" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"></textarea>
        </div>

        <h3 class="font-semibold text-emerald-900">Información de la Mascota</h3>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Nombre</label>
            <input v-model="petInfo.name" type="text" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Tipo</label>
            <input v-model="petInfo.type" type="text" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Rasgos (separados por coma)</label>
          <input v-model="traitsInput" type="text" placeholder="juguetón, tranquilo, cariñoso..." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <LoadingButton :loading="loading" type="submit" variant="primary" class="w-full">
          Analizar Solicitud
        </LoadingButton>
      </form>

      <div v-if="result" class="mt-6 space-y-4 rounded-lg bg-emerald-50 p-4">
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-emerald-900">Nivel de Riesgo:</h3>
          <span :class="getRiskColor(result.riskLevel)" class="rounded-full px-3 py-1 text-sm font-medium">
            {{ result.riskLevel?.toUpperCase() }}
          </span>
        </div>

        <div>
          <h4 class="mb-2 font-semibold text-emerald-900">Puntaje de Aprobación: {{ result.approvalScore }}/100</h4>
          <div class="h-2 rounded-full bg-gray-200">
            <div :style="{ width: result.approvalScore + '%' }" class="h-2 rounded-full bg-emerald-600"></div>
          </div>
        </div>

        <div>
          <h4 class="mb-2 font-semibold text-emerald-900">Resumen:</h4>
          <p class="text-gray-700">{{ result.summary }}</p>
        </div>

        <div v-if="result.riskFactors?.length" class="rounded-lg bg-red-50 p-3">
          <h4 class="mb-2 font-semibold text-red-800">Factores de Riesgo:</h4>
          <ul class="list-inside list-disc text-sm text-red-700">
            <li v-for="factor in result.riskFactors" :key="factor">{{ factor }}</li>
          </ul>
        </div>

        <div v-if="result.positiveFactors?.length" class="rounded-lg bg-green-50 p-3">
          <h4 class="mb-2 font-semibold text-green-800">Factores Positivos:</h4>
          <ul class="list-inside list-disc text-sm text-green-700">
            <li v-for="factor in result.positiveFactors" :key="factor">{{ factor }}</li>
          </ul>
        </div>

        <div v-if="result.recommendations?.length" class="rounded-lg bg-blue-50 p-3">
          <h4 class="mb-2 font-semibold text-blue-800">Recomendaciones:</h4>
          <ul class="list-inside list-disc text-sm text-blue-700">
            <li v-for="rec in result.recommendations" :key="rec">{{ rec }}</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import LoadingButton from '~/components/ui/LoadingButton.vue'

const emit = defineEmits(['close'])

const adoptionRequest = ref({
  name: '',
  email: '',
  phone: '',
  housingType: '',
  hasYard: false,
  hasOtherPets: false,
  hasChildren: false,
  experience: '',
  timeAvailable: '',
  reason: '',
  references: ''
})

const petInfo = ref({
  name: '',
  type: '',
  breed: '',
  age: '',
  traits: [],
  adoptionRequirements: ''
})

const traitsInput = ref('')
const loading = ref(false)
const result = ref(null)

watch(traitsInput, (newVal) => {
  petInfo.value.traits = newVal.split(',').map(t => t.trim()).filter(t => t)
})

const getRiskColor = (level) => {
  switch (level) {
    case 'bajo': return 'bg-green-100 text-green-800'
    case 'medio': return 'bg-yellow-100 text-yellow-800'
    case 'alto': return 'bg-red-100 text-red-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

const analyzeRequest = async () => {
  loading.value = true
  try {
    const response = await useCerebrasAdoptionAnalysis(adoptionRequest.value, petInfo.value)
    result.value = response
  } catch (error) {
    console.error('Error analyzing adoption request:', error)
    alert('Error al analizar la solicitud. Por favor intenta nuevamente.')
  } finally {
    loading.value = false
  }
}
</script>
