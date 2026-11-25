<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-2xl font-bold text-emerald-900">Generador de Certificados</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form @submit.prevent="generateCertificate" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Tipo de Certificado</label>
          <select v-model="form.certificateType" required class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none">
            <option value="adoption">Certificado de Adopción</option>
            <option value="foster">Certificado de Hogar Temporal</option>
            <option value="volunteer">Certificado de Voluntariado</option>
          </select>
        </div>

        <h3 class="font-semibold text-emerald-900">Información de la Mascota</h3>
        
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Nombre</label>
            <input v-model="form.pet.name" type="text" required class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Tipo</label>
            <input v-model="form.pet.type" type="text" required class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Raza (opcional)</label>
            <input v-model="form.pet.breed" type="text" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Edad (opcional)</label>
            <input v-model="form.pet.age" type="text" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
          </div>
        </div>

        <h3 class="font-semibold text-emerald-900">Información del Adoptante/Voluntario</h3>

        <div>
          <label class="block text-sm font-medium text-gray-700">Nombre</label>
          <input v-model="form.adopter.name" type="text" required class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Fecha</label>
          <input v-model="form.adoptionDate" type="date" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none" />
        </div>

        <LoadingButton :loading="loading" type="submit" variant="primary" class="w-full">
          Generar Certificado
        </LoadingButton>
      </form>

      <div v-if="result" class="mt-6 rounded-lg bg-emerald-50 p-4">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="font-semibold text-emerald-900">Certificado Generado</h3>
          <span class="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-800">
            {{ result.certificateNumber }}
          </span>
        </div>
        <div class="whitespace-pre-wrap rounded-lg bg-white p-4 text-gray-700 shadow-sm">
          {{ result.content }}
        </div>
        <div class="mt-4 flex gap-2">
          <button @click="copyToClipboard" class="rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
            Copiar Texto
          </button>
          <button @click="downloadCertificate" class="rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
            Descargar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import LoadingButton from '~/components/ui/LoadingButton.vue'

const emit = defineEmits(['close'])

const form = ref({
  certificateType: 'adoption',
  pet: {
    name: '',
    type: '',
    breed: '',
    age: '',
    gender: ''
  },
  adopter: {
    name: ''
  },
  adoptionDate: new Date().toISOString().split('T')[0]
})

const loading = ref(false)
const result = ref(null)

const generateCertificate = async () => {
  loading.value = true
  try {
    const response = await useCerebrasCertificateGenerator(form.value)
    result.value = response
  } catch (error) {
    console.error('Error generating certificate:', error)
    alert('Error al generar el certificado. Por favor intenta nuevamente.')
  } finally {
    loading.value = false
  }
}

const copyToClipboard = async () => {
  if (result.value) {
    await navigator.clipboard.writeText(result.value.content)
    alert('¡Texto copiado al portapapeles!')
  }
}

const downloadCertificate = () => {
  if (result.value) {
    const blob = new Blob([result.value.content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `certificado-${result.value.certificateNumber}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }
}
</script>
