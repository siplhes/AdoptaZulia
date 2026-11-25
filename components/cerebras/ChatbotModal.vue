<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-2xl font-bold text-emerald-900">Chatbot AdoptaZulia</h2>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Chat messages -->
      <div class="mb-4 h-96 overflow-y-auto rounded-lg border border-gray-200 p-4">
        <div v-if="messages.length === 0" class="flex h-full items-center justify-center text-gray-500">
          <p>Haz una pregunta sobre adopción o cuidado de mascotas</p>
        </div>
        <div v-for="(msg, index) in messages" :key="index" class="mb-4">
          <div :class="msg.role === 'user' ? 'ml-auto bg-emerald-600 text-white' : 'mr-auto bg-gray-200 text-gray-800'" class="max-w-[80%] rounded-lg px-4 py-2">
            {{ msg.content }}
          </div>
        </div>
      </div>

      <!-- Input form -->
      <form @submit.prevent="sendMessage" class="flex gap-2">
        <input
          v-model="question"
          type="text"
          placeholder="Escribe tu pregunta..."
          :disabled="loading"
          class="flex-1 rounded-md border border-gray-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
        />
        <LoadingButton :loading="loading" type="submit" variant="primary">
          Enviar
        </LoadingButton>
      </form>

      <!-- Quick questions -->
      <div class="mt-4">
        <p class="mb-2 text-sm text-gray-600">Preguntas frecuentes:</p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="quickQ in quickQuestions"
            :key="quickQ"
            @click="question = quickQ"
            class="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-700 hover:bg-emerald-200"
          >
            {{ quickQ }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import LoadingButton from '~/components/ui/LoadingButton.vue'

const emit = defineEmits(['close'])

const question = ref('')
const loading = ref(false)
const messages = ref([])

const quickQuestions = [
  '¿Cómo adoptar una mascota?',
  '¿Qué necesito para adoptar?',
  '¿Cómo cuidar a un perro?',
  '¿Cómo cuidar a un gato?',
  '¿Cuándo vacunar a mi mascota?'
]

const sendMessage = async () => {
  if (!question.value.trim() || loading.value) return

  const userQuestion = question.value
  messages.value.push({ role: 'user', content: userQuestion })
  question.value = ''
  loading.value = true

  try {
    const response = await useCerebrasChatbot({
      question: userQuestion,
      conversationHistory: messages.value.slice(0, -1)
    })
    messages.value.push({ role: 'assistant', content: response.answer })
  } catch (error) {
    console.error('Error in chatbot:', error)
    messages.value.push({ role: 'assistant', content: 'Lo siento, hubo un error. Por favor intenta nuevamente.' })
  } finally {
    loading.value = false
  }
}
</script>
