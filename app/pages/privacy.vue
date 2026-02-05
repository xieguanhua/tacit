<template>
  <div class="max-w-3xl mx-auto py-8">
    <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-1">
      {{ $t('privacy.title') }}
    </h1>
    <p class="text-sm text-gray-500 dark:text-gray-400 mb-8">
      {{ $t('privacy.updated') }}: {{ updatedDate }}
    </p>
    <div class="space-y-6 text-gray-700 dark:text-gray-300">
      <section>
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">{{ $t('privacy.s1Title') }}</h2>
        <p class="leading-relaxed">{{ $t('privacy.s1Body') }}</p>
      </section>
      <section>
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">{{ $t('privacy.s2Title') }}</h2>
        <p class="leading-relaxed">{{ $t('privacy.s2Body') }}</p>
      </section>
      <section>
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">{{ $t('privacy.s3Title') }}</h2>
        <p class="leading-relaxed">{{ $t('privacy.s3Body') }}</p>
      </section>
      <section>
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">{{ $t('privacy.s4Title') }}</h2>
        <p class="leading-relaxed">{{ $t('privacy.s4Body') }}</p>
      </section>
      <section>
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">{{ $t('privacy.s5Title') }}</h2>
        <p class="leading-relaxed">{{ $t('privacy.s5Body') }}</p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const updatedDate = '2025-02-04'
</script>
