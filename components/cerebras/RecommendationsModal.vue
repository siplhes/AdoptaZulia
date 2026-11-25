<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-2xl font-bold text-emerald-900">Recomendaciones de Mascotas</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form @submit.prevent="generateRecommendations" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Tipo de mascota</label>
          <select v-model="preferences.type" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none">
            <option value="">Cualquiera</option>
            <option value="perro">Perro</option>
            <option value="gato">Gato</option>
            <option value="ave">Ave</option>
            <option value="conejo">Conejo</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Tamaño preferido</label>
          <select v-model="preferences.size" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none">
            <option value="">Cualquiera</option>
            <option value="pequeño">Pequeño</option>
            <option value="mediano">Mediano</option>
            <option value="grande">Grande</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Edad preferida</label>
          <select v-model="preferences.age" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none">
            <option value="">Cualquiera</option>
            <option value="cachorro">Cachorro</option>
            <option value="joven">Joven</option>
            <option value="adulto">Adulto</option>
            <option value="senior">Senior</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Género</label>
          <select v-model="preferences.gender" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none">
            <option value="">Cualquiera</option>
            <option value="macho">Macho</option>
            <option value="hembra">Hembra</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Tipo de vivienda</label>
          <input v-model="preferences.housing" type="text" placeholder="Apartamento, casa con patio, etc." class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Experiencia con mascotas</label>
          <input v-model="preferences.experience" type="text" placeholder="Principiante, intermedio, experto" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Tiempo disponible</label>
          <input v-model="preferences.timeAvailable" type="text" placeholder="Poco, moderado, mucho" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div class="flex gap-4">
          <label class="flex items-center">
            <input v-model="preferences.hasChildren" type="checkbox" class="mr-2" />
            <span class="text-sm text-gray-700">Tiene niños</span>
          </label>
          <label class="flex items-center">
            <input v-model="preferences.hasOtherPets" type="checkbox" class="mr-2" />
            <span class="text-sm text-gray-700">Tiene otras mascotas</span>
          </label>
        </div>

        <LoadingButton :loading="loading" type="submit" variant="primary" class="w-full">
          Generar Recomendaciones
        </LoadingButton>
      </form>

      <div v-if="result" class="mt-6 rounded-lg bg-emerald-50 p-4">
        <h3 class="mb-2 font-semibold text-emerald-900">Resumen:</h3>
        <p class="mb-4 text-gray-700">{{ result.summary }}</p>
        
        <h4 class="mb-2 font-semibold text-emerald-900">Recomendaciones:</h4>
        <div v-for="(rec, index) in result.recommendations" :key="index" class="mb-3 rounded-lg bg-white p-3 shadow-sm">
          <div class="flex items-center justify-between">
            <h5 class="font-semibold text-emerald-800">{{ rec.petName }}</h5>
            <span class="rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-800">{{ rec.matchScore }}% match</span>
          </div>
          <p class="mt-1 text-sm text-gray-600">{{ rec.reason }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import LoadingButton from '~/components/ui/LoadingButton.vue'

const emit = defineEmits(['close'])

const preferences = ref({
  type: '',
  size: '',
  age: '',
  gender: '',
  housing: '',
  experience: '',
  timeAvailable: '',
  hasChildren: false,
  hasOtherPets: false
})

const loading = ref(false)
const result = ref(null)

const generateRecommendations = async () => {
  loading.value = true
  try {
    // Mock available pets for demo
    const availablePets = [
      { name: 'Max', type: 'perro', breed: 'Labrador', age: '2 años', gender: 'macho', size: 'grande' },
      { name: 'Luna', type: 'gato', breed: 'Siamés', age: '1 año', gender: 'hembra', size: 'pequeño' },
      { name: 'Rocky', type: 'perro', breed: 'Bulldog', age: '3 años', gender: 'macho', size: 'mediano' },
      { name: 'Mia', type: 'gato', breed: 'Persa', age: '4 años', gender: 'hembra', size: 'mediano' },
      { name: 'Charlie', type: 'perro', breed: 'Golden Retriever', age: 'cachorro', gender: 'macho', size: 'grande' }
    ]
    
    const response = await useCerebrasPetRecommendations(preferences.value, availablePets)
    result.value = response
  } catch (error) {
    console.error('Error generating recommendations:', error)
    alert('Error al generar recomendaciones. Por favor intenta nuevamente.')
  } finally {
    loading.value = false
  }
}
</script>
