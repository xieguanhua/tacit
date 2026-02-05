<template>
  <div class="max-w-2xl mx-auto py-10">
    <div v-if="loading" class="space-y-6 text-center">
      <USkeleton class="h-8 w-48 mx-auto" />
      <USkeleton class="h-64 w-full rounded-xl" />
    </div>

    <template v-else-if="room">
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 mb-4 animate-bounce">
          <Icon name="lucide:party-popper" class="text-3xl" />
        </div>
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">{{ $t('game.room.title') }}</h1>
        <p class="text-gray-500">{{ $t('game.room.created') }}</p>
      </div>

      <UCard class="mb-8 border-t-4 border-t-primary-500 shadow-xl overflow-hidden">
        <div class="p-2 text-center space-y-6">
          <div class="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-6 border border-dashed border-gray-300 dark:border-gray-700">
            <p class="text-sm font-medium text-gray-500 mb-3 uppercase tracking-wider">{{ $t('game.room.inviteHint') }}</p>
            
            <div class="flex items-center gap-2 max-w-md mx-auto">
              <div class="relative flex-1 group">
                <input 
                  :value="shareUrl" 
                  readonly 
                  class="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 font-mono focus:outline-none focus:ring-2 focus:ring-primary-500/50 cursor-pointer"
                  @click="copyLink"
                />
                <div class="absolute inset-y-0 right-2 flex items-center">
                  <Icon name="lucide:copy" class="text-gray-400 group-hover:text-primary-500 transition-colors" />
                </div>
              </div>
              <UButton @click="copyLink" color="primary" variant="soft" icon="i-lucide-copy" size="lg">
                {{ $t('game.room.copy') }}
              </UButton>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <UButton :loading="starting" @click="startGame" size="xl" class="min-w-[140px]" icon="i-lucide-play">
              {{ $t('game.room.startGame') }}
            </UButton>
            <UButton variant="outline" :to="`/game/play?code=${room.code}`" size="xl" icon="i-lucide-log-in">
              {{ $t('game.room.goPlay') }}
            </UButton>
          </div>
        </div>
        
        <template #footer>
          <div class="flex items-center justify-between px-2">
            <div class="flex items-center gap-2 text-sm text-gray-500">
              <Icon name="lucide:users" />
              <span>{{ $t('game.room.members', { count: room.members?.length ?? 0 }) }}</span>
            </div>
            <div class="flex -space-x-2 overflow-hidden">
              <UAvatar 
                v-for="i in Math.min(room.members?.length || 0, 5)" 
                :key="i"
                :alt="`${$t('common.user')} ${i}`"
                size="xs"
                class="ring-2 ring-white dark:ring-gray-900"
              />
              <div v-if="(room.members?.length || 0) > 5" class="flex items-center justify-center w-6 h-6 rounded-full ring-2 ring-white dark:ring-gray-900 bg-gray-100 text-xs text-gray-500">
                +{{ (room.members?.length || 0) - 5 }}
              </div>
            </div>
          </div>
        </template>
      </UCard>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
definePageMeta({ layout: 'default' })
const { t } = useI18n()
const route = useRoute()
const bankId = computed(() => route.query.bankId as string)
const count = computed(() => {
  const c = route.query.count
  if (c == null) return undefined
  const n = parseInt(c as string, 10)
  return Number.isInteger(n) && n > 0 ? n : undefined
})
const room = ref<{ code: string; members?: unknown[] } | null>(null)
const loading = ref(true)
const starting = ref(false)

const shareUrl = computed(() => {
  if (typeof window === 'undefined' || !room.value) return ''
  return `${window.location.origin}/game/join/${room.value.code}`
})

onMounted(async () => {
  if (!bankId.value) {
    await navigateTo('/game')
    return
  }
  try {
    const body: { questionBankId: string; mode: string; questionCount?: number } = {
      questionBankId: bankId.value,
      mode: 'tacit_room',
    }
    if (count.value != null) body.questionCount = count.value
    room.value = await $fetch('/api/game/room', {
      method: 'POST',
      body,
    })
  } catch (e: unknown) {
    useToast().add({ title: (e as Error).message || t('game.room.createFailed'), color: 'error' })
    await navigateTo('/game')
  } finally {
    loading.value = false
  }
})

function copyLink() {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    navigator.clipboard.writeText(shareUrl.value)
    useToast().add({ title: t('common.copySuccess') })
  }
}

async function startGame() {
  if (!room.value) return
  starting.value = true
  try {
    await $fetch(`/api/game/room/${room.value.code}/start`, { method: 'POST' })
    await navigateTo(`/game/play?code=${room.value.code}`)
  } catch (e: unknown) {
    useToast().add({ title: (e as Error).message || t('game.errors.opFailed'), color: 'error' })
  } finally {
    starting.value = false
  }
}
</script>
