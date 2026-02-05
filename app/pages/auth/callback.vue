<template>
  <div class="py-12 text-center">
    <p v-if="error" class="text-error">{{ error }}</p>
    <p v-else>{{ $t('auth.loggingIn') }}</p>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const route = useRoute()
const error = ref('')

onMounted(async () => {
  const code = route.query.code as string
  if (!code) {
    error.value = t('auth.noCode')
    return
  }
  try {
    await $fetch('/api/auth/wechat', {
      method: 'POST',
      body: { code },
    })
    await navigateTo('/')
  } catch (e: unknown) {
    error.value = (e as Error).message || t('auth.wechatFailed')
  }
})
</script>
