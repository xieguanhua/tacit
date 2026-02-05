<template>
  <div class="space-y-5 md:space-y-6 max-w-4xl mx-auto px-3 md:px-4">
    <div class="flex items-center gap-2 md:gap-3 mb-2 md:mb-4">
      <UButton variant="ghost" color="gray" size="sm" icon="i-lucide-arrow-left" :aria-label="$t('game.back')" class="-ml-1 shrink-0" @click="goBack" />
      <div class="flex items-center justify-center p-1.5 md:p-2 rounded-lg bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400">
        <Icon name="lucide:list-plus" class="text-xl md:text-2xl" />
      </div>
      <h1 class="text-xl md:text-3xl font-bold text-gray-900 dark:text-white">{{ $t('game.myCreated') }}</h1>
    </div>

    <div v-if="loading" class="py-8 text-center text-gray-500 dark:text-gray-400">{{ $t('game.loading') }}</div>
    <template v-else>
      <p v-if="list.length === 0" class="py-8 text-center text-gray-500 dark:text-gray-400">{{ $t('game.noCreatedYet') }}</p>
      <ul v-else class="space-y-3">
        <li
          v-for="room in list"
          :key="room.code"
          class="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div class="min-w-0">
            <p class="font-medium text-gray-900 dark:text-white truncate">{{ room.questionBankName }}</p>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {{ formatDate(room.createdAt) }} · {{ $t(`game.status.${room.status}`) }}
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <UButton
              size="sm"
              color="primary"
              variant="soft"
              :to="`/game/result/${room.code}`"
              icon="i-lucide-bar-chart-2"
            >
              {{ $t('game.viewResult') }}
            </UButton>
            <UButton
              size="sm"
              variant="outline"
              icon="i-lucide-copy"
              @click="copyJoinLink(room.code)"
            >
              {{ $t('game.copyJoinLink') }}
            </UButton>
          </div>
        </li>
      </ul>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

type RoomItem = { code: string; status: string; createdAt: string; questionBankName: string }

const list = ref<RoomItem[]>([])
const loading = ref(true)

async function fetchList() {
  loading.value = true
  try {
    const data = await $fetch<{ created: RoomItem[]; played: RoomItem[] }>('/api/game/rooms/mine')
    list.value = data.created
  } catch (e: unknown) {
    const err = e as { statusCode?: number }
    if (err?.statusCode === 401) {
      await navigateTo({ path: '/login', query: { redirect: '/game/created' } })
      return
    }
    useToast().add({ title: (e as Error)?.message || '加载失败', color: 'error' })
  } finally {
    loading.value = false
  }
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function copyJoinLink(code: string) {
  const url = `${window.location.origin}/game/join/${code}`
  navigator.clipboard.writeText(url).then(
    () => useToast().add({ title: useNuxtApp().$i18n.t('common.copySuccess'), color: 'success' }),
    () => useToast().add({ title: '复制失败', color: 'error' })
  )
}

function goBack() {
  if (window.history.length > 1) useRouter().back()
  else navigateTo('/')
}

onMounted(fetchList)
</script>
