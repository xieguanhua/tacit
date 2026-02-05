<template>
  <div class="space-y-5 md:space-y-6 max-w-4xl mx-auto px-3 md:px-4">
    <div class="flex items-center gap-2 md:gap-3 mb-2 md:mb-4">
      <UButton variant="ghost" color="gray" size="sm" icon="i-lucide-arrow-left" :aria-label="$t('game.back')" class="-ml-1 shrink-0" @click="goBack" />
      <div class="flex items-center justify-center p-1.5 md:p-2 rounded-lg bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400">
        <Icon name="lucide:gamepad-2" class="text-xl md:text-2xl" />
      </div>
      <h1 class="text-xl md:text-3xl font-bold text-gray-900 dark:text-white">{{ $t('game.title') }}</h1>
    </div>

    <!-- 我的：出题 / 答题 入口（与下方游戏类型区分） -->
    <section v-if="user" class="space-y-3">
      <h2 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        {{ $t('game.mySection') }}
      </h2>
      <div class="grid grid-cols-2 gap-3 md:gap-4">
        <NuxtLink
        to="/game/created"
        class="relative rounded-xl border-2 transition-all duration-200 text-left py-4 px-4 md:py-5 md:px-5 min-w-0 flex flex-col items-stretch border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-primary-300 dark:hover:border-primary-600 cursor-pointer"
      >
        <div class="flex items-center gap-2 mb-2 relative">
          <div class="flex items-center justify-center p-1.5 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 shrink-0">
            <Icon name="lucide:list-plus" class="text-base md:text-lg" />
          </div>
          <h3 class="text-sm md:text-base font-bold text-gray-900 dark:text-white break-words flex-1 min-w-0">{{ $t('game.myCreated') }}</h3>
        </div>
        <p class="text-xs md:text-sm text-gray-500 dark:text-gray-400 leading-relaxed break-words">{{ $t('game.myCreatedDesc') }}</p>
      </NuxtLink>
      <NuxtLink
        to="/game/played"
        class="relative rounded-xl border-2 transition-all duration-200 text-left py-4 px-4 md:py-5 md:px-5 min-w-0 flex flex-col items-stretch border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-primary-300 dark:hover:border-primary-600 cursor-pointer"
      >
        <div class="flex items-center gap-2 mb-2 relative">
          <div class="flex items-center justify-center p-1.5 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 shrink-0">
            <Icon name="lucide:clipboard-list" class="text-base md:text-lg" />
          </div>
          <h3 class="text-sm md:text-base font-bold text-gray-900 dark:text-white break-words flex-1 min-w-0">{{ $t('game.myPlayed') }}</h3>
        </div>
        <p class="text-xs md:text-sm text-gray-500 dark:text-gray-400 leading-relaxed break-words">{{ $t('game.myPlayedDesc') }}</p>
      </NuxtLink>
      </div>
    </section>

    <!-- 游戏类型：选择玩法 -->
    <section class="space-y-3 pt-2">
      <h2 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        {{ $t('game.chooseMode') }}
      </h2>
      <div class="grid grid-cols-2 gap-3 md:gap-5 md:grid-cols-2">
      <button
        type="button"
        class="relative rounded-xl border-2 transition-all duration-200 text-left py-4 px-4 md:py-5 md:px-5 min-w-0 flex flex-col items-stretch"
        :class="mode === 'link' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-primary-300 dark:hover:border-primary-600'"
        @click="mode = 'link'"
      >
        <div class="flex items-center gap-2 mb-2 relative">
          <div class="flex items-center justify-center p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shrink-0">
            <Icon name="lucide:link" class="text-base md:text-lg" />
          </div>
          <h3 class="text-sm md:text-base font-bold text-gray-900 dark:text-white break-words flex-1 min-w-0">{{ $t('game.modeLink') }}</h3>
        </div>
        <p class="text-xs md:text-sm text-gray-500 dark:text-gray-400 leading-relaxed break-words">{{ $t('game.modeLinkDesc') }}</p>
      </button>

      <button
        type="button"
        class="relative rounded-xl border-2 transition-all duration-200 text-left py-4 px-4 md:py-5 md:px-5 min-w-0 flex flex-col items-stretch"
        :class="mode === 'room' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-primary-300 dark:hover:border-primary-600'"
        @click="mode = 'room'"
      >
        <div class="flex items-center gap-2 mb-2 relative">
          <div class="flex items-center justify-center p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 shrink-0">
            <Icon name="lucide:users" class="text-base md:text-lg" />
          </div>
          <h3 class="text-sm md:text-base font-bold text-gray-900 dark:text-white break-words flex-1 min-w-0 ">{{ $t('game.modeRoom') }}</h3>
        </div>
        <p class="text-xs md:text-sm text-gray-500 dark:text-gray-400 leading-relaxed break-words">{{ $t('game.modeRoomDesc') }}</p>
      </button>
      </div>
    </section>

    <!-- 题数量选择（选择玩法后滚动到此区域，露出开始按钮） -->
    <div ref="countCardRef">
      <transition name="fade" mode="out-in">
        <UCard v-if="mode" class="border-t-4 border-t-primary-500 shadow-lg p-4 md:p-5">
        <template #header>
          <div class="flex items-center gap-2">
            <Icon name="lucide:list-checks" class="text-base md:text-lg text-gray-500 shrink-0" />
            <h2 class="font-semibold text-base md:text-lg">{{ $t('game.chooseCount') }}</h2>
          </div>
        </template>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
          <button
            v-for="n in [10, 20, 50]"
            :key="n"
            class="py-3 px-4 rounded-xl border-2 transition-all text-center font-medium text-sm md:text-base"
            :class="countMode === 'fixed' && count === n ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600 text-gray-700 dark:text-gray-300'"
            @click="countMode = 'fixed'; count = n"
          >
            {{ n }}{{ $t('game.questions') }}
          </button>
          <button
            class="py-3 px-4 rounded-xl border-2 transition-all text-center font-medium text-sm md:text-base"
            :class="countMode === 'custom' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600 text-gray-700 dark:text-gray-300'"
            @click="countMode = 'custom'"
          >
            {{ $t('game.countCustom') }}
          </button>
        </div>
        <div v-if="countMode === 'custom'" class="mt-2 md:mt-3 flex items-center gap-2">
          <UInput
            v-model.number="customCount"
            type="number"
            :min="COUNT_MIN"
            :max="COUNT_MAX"
            size="lg"
            class="flex-1 min-h-11 [&_input]:min-h-11"
            :placeholder="t('game.countPlaceholder')"
          />
          <span class="text-sm text-gray-500">{{ $t('game.questions') }}</span>
        </div>
        <p v-if="countError" class="mt-2 text-sm text-red-500">{{ countError }}</p>
        <div v-if="effectiveCount > 0 && !countError" class="mt-4 md:mt-6 flex justify-center">
          <UButton
            size="lg"
            :loading="starting"
            :disabled="banks.length === 0"
            icon="i-lucide-arrow-right"
            @click="start"
          >
            {{ mode === 'room' ? $t('game.startRoom') : $t('game.startLink') }}
          </UButton>
        </div>
      </UCard>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
definePageMeta({ layout: 'default' })
const { t } = useI18n()
const mode = ref<'link' | 'room' | ''>('')
const countMode = ref<'fixed' | 'custom'>('fixed')
const count = ref(10)
const customCount = ref(20)
const banks = ref<{ id: string; name: string; questionCount: number }[]>([])
const loading = ref(true)
const starting = ref(false)
const user = ref<{ id: string } | null>(null)
const countCardRef = ref<HTMLElement | null>(null)

function goBack() {
  if (typeof window !== 'undefined' && window.history.length > 1) useRouter().back()
  else navigateTo('/')
}

onMounted(async () => {
  try {
    user.value = await $fetch<{ id: string }>('/api/auth/me')
  } catch {
    user.value = null
  }
})

const COUNT_MIN = 1
const COUNT_MAX = 100

const effectiveCount = computed(() => {
  if (countMode.value === 'custom') {
    const n = Number(customCount.value)
    if (!Number.isInteger(n) || n < COUNT_MIN || n > COUNT_MAX) return 0
    return n
  }
  return count.value
})

const countError = computed(() => {
  if (countMode.value !== 'custom') return ''
  const n = Number(customCount.value)
  if (Number.isInteger(n) && n >= COUNT_MIN && n <= COUNT_MAX) return ''
  return t('game.countInvalid', { min: COUNT_MIN, max: COUNT_MAX })
})

watch(mode, async (newMode) => {
  if (!newMode) return
  loading.value = true
  try {
    const bankType = newMode === 'room' ? 'tacit_room' : 'tacit_link'
    banks.value = await $fetch<typeof banks.value>(`/api/question-banks?type=${bankType}`)
  } catch {
    useToast().add({ title: t('game.errors.pleaseLogin'), color: 'warning' })
    await navigateTo('/login')
  } finally {
    loading.value = false
  }
  await nextTick()
  countCardRef.value?.scrollIntoView({ behavior: 'smooth', block: 'end' })
}, { immediate: true })

async function start() {
  const n = effectiveCount.value
  if (n <= 0 || countError.value) return
  if (banks.value.length === 0) {
    useToast().add({ title: t('game.errors.noBank'), color: 'warning' })
    return
  }
  const bankId = banks.value[0].id
  starting.value = true
  try {
    if (mode.value === 'link') {
      await navigateTo(`/game/play?bankId=${bankId}&mode=link&count=${n}`)
    } else {
      await navigateTo(`/game/room/new?bankId=${bankId}&count=${n}`)
    }
  } finally {
    starting.value = false
  }
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
