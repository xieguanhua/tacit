<template>
  <div class="space-y-20 py-10">
    <!-- Hero Section -->
    <section class="text-center relative">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm font-medium mb-6 animate-fade-in-up">
        <span class="relative flex h-2 w-2">
          <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
          <span class="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
        </span>
        {{ $t('home.badge') }}
      </div>
      
      <h1 class="text-4xl sm:text-6xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-6 animate-fade-in-up delay-100">
        {{ $t('home.title') }}
      </h1>
      
      <p class="mt-4 text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200">
        {{ $t('home.subtitle') }}
      </p>
      
      <div v-if="!user" class="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-300">
        <UButton to="/login" size="xl" class="min-w-[160px] font-semibold shadow-lg shadow-primary-500/20" icon="i-lucide-arrow-right" trailing>
          {{ $t('home.loginCta') }}
        </UButton>
        <UButton to="/game" variant="ghost" size="xl" class="min-w-[160px] font-semibold" icon="i-lucide-gamepad-2">
          {{ $t('home.game.title') }}
        </UButton>
      </div>
    </section>

    <!-- Features Grid -->
    <div class="grid gap-8 md:grid-cols-3 max-w-6xl mx-auto">
      <NuxtLink to="/game" class="group relative bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm hover:shadow-xl hover:shadow-primary-500/10 border border-gray-100 dark:border-gray-700 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
        <div class="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-primary-50 dark:bg-primary-900/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
        
        <div class="relative z-10">
          <div class="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-primary-600 dark:text-primary-400 mb-6 group-hover:scale-110 transition-transform duration-300">
            <Icon name="lucide:gamepad-2" class="text-2xl" />
          </div>
          
          <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-primary-500 transition-colors">
            {{ $t('home.game.title') }}
          </h2>
          
          <p class="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
            {{ $t('home.game.desc') }}
          </p>
          
          <div class="flex items-center text-primary-600 dark:text-primary-400 font-medium text-sm group-hover:gap-2 transition-all">
            {{ $t('home.playNow') }} <Icon name="lucide:arrow-right" class="ml-1 transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </NuxtLink>

      <NuxtLink to="/truth" class="group relative bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm hover:shadow-xl hover:shadow-rose-500/10 border border-gray-100 dark:border-gray-700 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
        <div class="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-rose-50 dark:bg-rose-900/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
        
        <div class="relative z-10">
          <div class="w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-900/50 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-6 group-hover:scale-110 transition-transform duration-300">
            <Icon name="lucide:heart-handshake" class="text-2xl" />
          </div>
          
          <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-rose-500 transition-colors">
            {{ $t('home.truth.title') }}
          </h2>
          
          <p class="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
            {{ $t('home.truth.desc') }}
          </p>
          
          <div class="flex items-center text-rose-600 dark:text-rose-400 font-medium text-sm group-hover:gap-2 transition-all">
            {{ $t('home.explore') }} <Icon name="lucide:arrow-right" class="ml-1 transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </NuxtLink>

      <NuxtLink to="/whisper" class="group relative bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 border border-gray-100 dark:border-gray-700 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
        <div class="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-indigo-50 dark:bg-indigo-900/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
        
        <div class="relative z-10">
          <div class="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-6 group-hover:scale-110 transition-transform duration-300">
            <Icon name="lucide:message-square-dashed" class="text-2xl" />
          </div>
          
          <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-indigo-500 transition-colors">
            {{ $t('home.whisper.title') }}
          </h2>
          
          <p class="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
            {{ $t('home.whisper.desc') }}
          </p>
          
          <div class="flex items-center text-indigo-600 dark:text-indigo-400 font-medium text-sm group-hover:gap-2 transition-all">
            {{ $t('home.sendWhisper') }} <Icon name="lucide:arrow-right" class="ml-1 transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const user = ref<{ id: string } | null>(null)
onMounted(async () => {
  try {
    user.value = await $fetch('/api/auth/me')
  } catch {
    user.value = null
  }
})
</script>

<style scoped>
.animate-fade-in-up {
  animation: fadeInUp 0.8s ease-out forwards;
  opacity: 0;
  transform: translateY(20px);
}

.delay-100 { animation-delay: 0.1s; }
.delay-200 { animation-delay: 0.2s; }
.delay-300 { animation-delay: 0.3s; }

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
