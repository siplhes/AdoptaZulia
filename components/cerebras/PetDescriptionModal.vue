<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-2xl font-bold text-emerald-900">Generar Descripción de Mascota</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form @submit.prevent="generateDescription" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Nombre</label>
          <input v-model="form.name" type="text" required class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Tipo</label>
          <select v-model="form.type" required class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none">
            <option value="perro">Perro</option>
            <option value="gato">Gato</option>
            <option value="ave">Ave</option>
            <option value="conejo">Conejo</option>
            <option value="otro">Otro</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Raza (opcional)</label>
          <input v-model="form.breed" type="text" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Edad (opcional)</label>
          <input v-model="form.age" type="text" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Género (opcional)</label>
          <select v-model="form.gender" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none">
            <option value="">Seleccionar</option>
            <option value="macho">Macho</option>
            <option value="hembra">Hembra</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Tamaño (opcional)</label>
          <select v-model="form.size" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none">
            <option value="">Seleccionar</option>
            <option value="pequeño">Pequeño</option>
            <option value="mediano">Mediano</option>
            <option value="grande">Grande</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Rasgos (separados por coma, opcional)</label>
          <input v-model="traitsInput" type="text" placeholder="juguetón, cariñoso, tranquilo" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <LoadingButton :loading="loading" type="submit" variant="primary" class="w-full">
          Generar Descripción
        </LoadingButton>
      </form>

      <div v-if="result" class="mt-6 rounded-lg bg-emerald-50 p-4">
        <h3 class="mb-2 font-semibold text-emerald-900">Descripción Generada:</h3>
        <p class="text-gray-700">{{ result }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import LoadingButton from '~/components/ui/LoadingButton.vue'

const emit = defineEmits(['close'])

const form = ref({
  name: '',
  type: 'perro',
  breed: '',
  age: '',
  gender: '',
  size: '',
  traits: [],
  healthStatus: undefined,
  idealFor: []
})

const traitsInput = ref('')
const loading = ref(false)
const result = ref('')

watch(traitsInput, (newVal) => {
  form.value.traits = newVal.split(',').map(t => t.trim()).filter(t => t)
})

const generateDescription = async () => {
  loading.value = true
  try {
    const response = await useCerebrasPetDescription(form.value)
    result.value = response.description
  } catch (error) {
    console.error('Error generating description:', error)
    alert('Error al generar la descripción. Por favor intenta nuevamente.')
  } finally {
    loading.value = false
  }
}
</script>
