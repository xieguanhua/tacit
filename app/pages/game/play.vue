<template>
  <div class="max-w-2xl mx-auto pb-6">
    <div class="text-center mb-4">
      <div class="inline-flex p-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-500 mb-1.5">
        <Icon name="lucide:gamepad-2" class="text-xl" />
      </div>
      <h1 class="text-xl font-bold text-gray-900 dark:text-white">{{ $t('game.play.title') }}</h1>
    </div>

    <div class="flex flex-col overflow-hidden min-h-[70vh]">
        <div class="flex-shrink-0 flex items-center justify-center gap-2 text-sm text-gray-500 mb-2">
          <p class="text-center">{{ $t('game.play.hint') }}</p>
          <div class="font-medium bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 rounded-full shrink-0 text-xs">
            {{ Object.keys(answers).length }} / {{ questions.length }}
          </div>
        </div>

        <form class="flex flex-col flex-1 overflow-hidden min-h-0" @submit.prevent="submitAnswers">
          <!-- 单题视图 -->
          <template v-if="currentIndex < questions.length">
            <div class="flex-1 overflow-hidden flex flex-col min-h-0">
              <transition name="slide-fade" mode="out-in">
                <UCard
                  v-if="currentQuestion"
                  :key="currentQuestion.id"
                  class="overflow-hidden border-l-4 border-l-primary-500 flex-shrink-0 transition-all duration-300"
                  :class="{ 'ring-2 ring-primary-500/20': answers[currentQuestion.id] }"
                >
                  <template #header>
                    <div class="flex items-start gap-3">
                      <span class="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-bold text-sm">
                        {{ currentIndex + 1 }}
                      </span>
                      <span class="font-medium text-lg pt-0.5">{{ locale === 'en' && currentQuestion.titleEn ? currentQuestion.titleEn : currentQuestion.title }}</span>
                    </div>
                  </template>

                  <div class="pl-11">
                    <div v-if="hasOptions(currentQuestion)" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        v-for="opt in currentQuestionOptions"
                        :key="`${currentQuestion.id}-${String(opt)}`"
                        class="relative px-4 py-3 text-left rounded-lg border-2 transition-all duration-200 focus:outline-none"
                        :class="currentAnswerForOptions === String(opt)
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 font-medium'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300'"
                        @click="selectOption(currentQuestion, String(opt))"
                      >
                        <span class="relative z-10">{{ opt }}</span>
                        <div v-if="currentAnswerForOptions === String(opt)" class="absolute inset-y-0 right-3 flex items-center text-primary-500">
                          <Icon name="lucide:check-circle-2" class="text-lg" />
                        </div>
                      </button>
                    </div>
                    <template v-else>
                      <UInput
                        v-model="answers[currentQuestion.id]"
                        :placeholder="$t('game.play.yourAnswer')"
                        size="lg"
                        icon="i-lucide-pencil"
                      />
                      <div class="mt-4 flex gap-3">
                        <UButton
                          v-if="currentIndex > 0"
                          type="button"
                          variant="outline"
                          color="primary"
                          size="lg"
                          icon="i-lucide-arrow-left"
                          @click="currentIndex--"
                        >
                          {{ $t('game.play.previous') }}
                        </UButton>
                        <UButton
                          type="button"
                          :label="currentIndex === questions.length - 1 ? $t('game.play.submit') : $t('game.play.next')"
                          icon="i-lucide-chevron-right"
                          :disabled="!answers[currentQuestion.id]?.trim()"
                          @click="currentIndex === questions.length - 1 ? submitAnswers() : goNext()"
                        />
                      </div>
                    </template>
                  </div>
                </UCard>
              </transition>
            </div>
          </template>

          <!-- 底部：上一题与下一题/提交 -->
          <div v-if="currentIndex < questions.length" class="play-nav-buttons flex-shrink-0 pt-5 grid grid-cols-2 gap-3">
            <UButton
              v-if="currentIndex > 0"
              type="button"
              variant="outline"
              color="primary"
              size="lg"
              class="font-medium w-full !justify-center"
              icon="i-lucide-arrow-left"
              @click="currentIndex--"
            >
              {{ $t('game.play.previous') }}
            </UButton>
            <div v-else class="w-full" />
            <UButton
              type="button"
              color="primary"
              size="lg"
              class="font-medium w-full !justify-center"
              :loading="currentIndex === questions.length - 1 && submitting"
              :disabled="!currentQuestion || (hasOptions(currentQuestion) ? !answers[currentQuestion.id] : !answers[currentQuestion.id]?.trim())"
              :icon="currentIndex === questions.length - 1 ? 'i-lucide-check' : 'i-lucide-arrow-right'"
              :trailing="currentIndex !== questions.length - 1"
              @click="currentIndex === questions.length - 1 ? submitAnswers() : goNext()"
            >
              {{ currentIndex === questions.length - 1 ? $t('game.play.submit') : $t('game.play.next') }}
            </UButton>
          </div>
        </form>
    </div>

  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
definePageMeta({ layout: 'default' })
const { t, locale } = useI18n()
const route = useRoute()
const bankId = computed(() => route.query.bankId as string)
const linkCount = computed(() => {
  const c = route.query.count
  if (c == null) return undefined
  const n = parseInt(c as string, 10)
  return Number.isInteger(n) && n > 0 ? n : undefined
})
const roomCode = ref('')
const questions = ref<{ id: string; title: string; titleEn?: string | null; options?: unknown; optionsEn?: unknown }[]>([])
const answers = ref<Record<string, string>>({})
const submitting = ref(false)
const currentIndex = ref(0)

const currentQuestion = computed(() => {
  const q = questions.value
  const i = currentIndex.value
  return q.length && i >= 0 && i < q.length ? q[i] : null
})

const currentQuestionOptions = computed(() => {
  const q = currentQuestion.value
  if (!q) return []
  const opts = locale.value === 'en' && Array.isArray(q.optionsEn) ? q.optionsEn : q.options
  return Array.isArray(opts) ? opts : []
})

const currentAnswerForOptions = computed(() => {
  const q = currentQuestion.value
  return q ? (answers.value[q.id] ?? '') : ''
})

function hasOptions(q: { options?: unknown; optionsEn?: unknown }) {
  const opts = locale.value === 'en' && Array.isArray(q.optionsEn) ? q.optionsEn : q.options
  return Array.isArray(opts)
}

const optionSelectLock = ref(false)

function goNext() {
  if (currentIndex.value < questions.value.length) currentIndex.value++
}

function selectOption(q: { id: string }, opt: string) {
  if (optionSelectLock.value) return
  const value = String(opt)
  answers.value[q.id] = value
  if (currentIndex.value < questions.value.length - 1) {
    optionSelectLock.value = true
    goNext()
    setTimeout(() => { optionSelectLock.value = false }, 400)
  }
}

onMounted(async () => {
  const code = route.query.code as string
  if (code) {
    roomCode.value = code
    try {
      const user = await $fetch<{ id: string } | null>('/api/auth/me')
      if (!user) {
        await navigateTo({ path: '/login', query: { redirect: `/game/play?code=${code}` } })
        return
      }
      await $fetch(`/api/game/room/${code}/join`, { method: 'POST' })
    } catch (e: unknown) {
      if ((e as { statusCode?: number })?.statusCode === 401) {
        await navigateTo({ path: '/login', query: { redirect: `/game/play?code=${code}` } })
        return
      }
      /* already member or other error */ 
    }
    const room = await $fetch<{ questionBank: { questions: typeof questions.value } }>(`/api/game/room/${code}`)
    questions.value = room.questionBank?.questions ?? []
    return
  }
  if (!bankId.value) {
    await navigateTo('/game')
    return
  }
  const isLink = route.query.mode === 'link'
  const count = linkCount.value
  if (isLink && count != null) {
    try {
      const body: { questionBankId: string; mode: string; questionCount?: number } = {
        questionBankId: bankId.value,
        mode: 'tacit_link',
        questionCount: count,
      }
      const room = await $fetch<{ code: string; questionBank: { questions: typeof questions.value } }>('/api/game/room', {
        method: 'POST',
        body,
      })
      roomCode.value = room.code
      questions.value = room.questionBank?.questions ?? []
    } catch (e: unknown) {
      useToast().add({ title: (e as Error).message || t('game.errors.submitFailed'), color: 'error' })
      await navigateTo('/game')
      return
    }
  } else {
    const bank = await $fetch<{ questions: typeof questions.value }>(`/api/question-banks/${bankId.value}`)
    questions.value = bank?.questions ?? []
  }
  if (!questions.value.length) {
    useToast().add({ title: t('game.errors.emptyBank'), color: 'error' })
    await navigateTo('/game')
  }
})

const isLinkMode = computed(() => route.query.mode === 'link')

async function submitAnswers() {
  const roomId = roomCode.value
  if (roomId) {
    submitting.value = true
    try {
      try {
        await $fetch(`/api/game/room/${roomId}/answers`, {
          method: 'POST',
          body: { answers: Object.entries(answers.value).map(([questionId, content]) => ({ questionId, content })) },
        })
      } catch (e: unknown) {
        if ((e as { statusCode?: number })?.statusCode === 401) {
          submitting.value = false
          await navigateTo({ path: '/login', query: { redirect: `/game/play?code=${roomId}` } })
          return
        }
        throw e
      }
      if (isLinkMode.value) {
        await navigateTo(`/game/result/${roomId}`)
        return
      }
      const room = await $fetch<{ status: string }>(`/api/game/room/${roomId}`)
      if (room.status === 'finished') {
        await navigateTo(`/game/result/${roomId}`)
        return
      }
      useToast().add({ title: t('game.play.submitted') })
      await navigateTo(`/game/result/${roomId}`)
    } finally {
      submitting.value = false
    }
    return
  }
  submitting.value = true
  try {
    let code = roomCode.value
    if (!code) {
      const body: { questionBankId: string; mode: string; questionCount?: number } = {
        questionBankId: bankId.value,
        mode: 'tacit_link',
      }
      if (linkCount.value != null) body.questionCount = linkCount.value
      const room = await $fetch<{ code: string }>('/api/game/room', { method: 'POST', body })
      code = room.code
      roomCode.value = code
    }
    await $fetch(`/api/game/room/${code}/answers`, {
      method: 'POST',
      body: { answers: Object.entries(answers.value).map(([questionId, content]) => ({ questionId, content })) },
    })
    await navigateTo(`/game/result/${code}`)
  } catch (e: unknown) {
    useToast().add({ title: (e as Error).message || t('game.errors.submitFailed'), color: 'error' })
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.slide-fade-enter-active {
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}
.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(24px);
}
.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(-16px);
}
/* 上一题/下一题按钮内文案居中 */
.play-nav-buttons :deep([data-slot="base"]) {
  justify-content: center;
}
</style>
