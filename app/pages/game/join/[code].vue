<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold">{{ $t('game.join.title') }}</h1>
    <div v-if="room">
      <p class="text-neutral-600">{{ $t('game.join.bank') }}：{{ bankDisplayName }}，{{ room.questionBank?.questions?.length ?? 0 }}{{ $t('game.questions') }}</p>
      <UButton class="mt-4" block :to="`/game/play?code=${code}`">{{ $t('game.join.start') }}</UButton>
    </div>
    <p v-else-if="error" class="text-error">{{ error }}</p>
    <p v-else>{{ $t('game.loading') }}</p>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
definePageMeta({ layout: 'default' })
const { t, locale } = useI18n()
const route = useRoute()
const code = computed(() => route.params.code as string)
const room = ref<{ questionBank: { name: string; type?: string; questions: unknown[] } } | null>(null)
const error = ref('')

const bankDisplayName = computed(() => {
  const bank = room.value?.questionBank
  if (!bank) return ''
  if (locale.value === 'en' && bank.type) {
    if (bank.type === 'tacit_link') return 'Tacit - Link'
    if (bank.type === 'tacit_room') return 'Tacit - Room'
  }
  return bank.name
})

onMounted(async () => {
  try {
    const user = await $fetch<{ id: string } | null>('/api/auth/me')
    if (!user) {
      await navigateTo({ path: '/login', query: { redirect: `/game/join/${code.value}` } })
      return
    }
    room.value = await $fetch(`/api/game/room/${code.value}`)
    if (!room.value?.questionBank?.questions?.length) {
      error.value = t('game.join.invalid')
    }
  } catch (e: unknown) {
    if ((e as { statusCode?: number })?.statusCode === 401) {
      await navigateTo({ path: '/login', query: { redirect: `/game/join/${code.value}` } })
      return
    }
    error.value = (e as Error).message || t('game.join.loadFailed')
  }
})
</script>
