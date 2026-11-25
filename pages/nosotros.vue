<template>
  <div class="min-h-screen bg-[#FEFFFA] py-16 md:py-24">
    <div class="container mx-auto max-w-4xl px-4">
      <!-- Header -->
      <div class="mb-16 text-center">
        <h1 class="font-serif text-4xl font-bold text-emerald-900 md:text-5xl lg:text-6xl">
          Nosotros
        </h1>
        <p class="mt-4 text-lg text-emerald-800/60">Conoce más sobre nuestro equipo</p> 
    </div>

      <!-- Content -->
      <div class="prose prose-emerald prose-lg md:prose-xl mx-auto text-gray-600">
        <p class="lead text-2xl text-emerald-900">
       Somos un equipo apasionado por los animales y comprometido con su bienestar.
           Nuestra misión es conectar a los animales con sus futuros hogares amorosos.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'default' })
useHead({ title: 'Política de Privacidad | Adopta Zulia' })
</script>

<style scoped>
.prose h2 {
  margin-top: 0;
  margin-bottom: 1rem;
}
.prose p {
  margin-bottom: 1.5rem;
  line-height: 1.8;
}
</style>
