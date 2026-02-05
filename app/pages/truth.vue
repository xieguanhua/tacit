<template>
  <div class="max-w-3xl mx-auto space-y-10 py-6">
    <div class="text-center space-y-2">
      <div class="inline-flex p-3 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-500 mb-2">
        <Icon name="lucide:heart-handshake" class="text-2xl" />
      </div>
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white">{{ $t('truth.title') }}</h1>
      <p class="text-gray-500">{{ $t('home.truth.desc') }}</p>
    </div>

    <!-- 抽题区域 -->
    <div class="flex justify-center">
      <transition name="scale" mode="out-in">
        <UButton 
          v-if="!showForm" 
          @click="drawQuestion" 
          size="xl" 
          class="px-12 py-4 rounded-full shadow-lg shadow-rose-500/20 hover:scale-105 transition-transform"
          color="rose"
          icon="i-lucide-dices"
        >
          {{ $t('truth.draw') }}
        </UButton>
        
        <UCard v-else class="w-full max-w-xl border-t-4 border-t-rose-500 shadow-xl relative overflow-hidden">
          <div class="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-rose-50 dark:bg-rose-900/20 rounded-full blur-2xl"></div>
          
          <template #header>
            <div class="flex items-start gap-3">
              <Icon name="lucide:quote" class="text-rose-300 text-4xl shrink-0 -mt-2" />
              <h3 class="font-bold text-xl text-gray-900 dark:text-white leading-relaxed">
                {{ currentQuestion?.title }}
              </h3>
            </div>
          </template>
          
          <div class="space-y-5">
            <UFormField :label="$t('truth.yourAnswer')">
              <UTextarea 
                v-model="reply" 
                :placeholder="$t('truth.answerPlaceholder')" 
                :rows="5" 
                variant="outline"
                class="bg-gray-50 dark:bg-gray-900"
              />
            </UFormField>
            
            <div class="flex items-center justify-between pt-2">
              <UCheckbox 
                v-model="isPublic" 
                :label="$t('truth.publicLabel')" 
                color="rose"
              />
              <div class="flex gap-3">
                <UButton variant="ghost" @click="showForm = false" color="gray">
                  {{ $t('truth.changeQuestion') }}
                </UButton>
                <UButton :loading="submitting" @click="submitAnswer" color="rose">
                  {{ $t('truth.submit') }}
                </UButton>
              </div>
            </div>
          </div>
        </UCard>
      </transition>
    </div>

    <!-- 公开回答列表 -->
    <section class="space-y-6">
      <div class="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-2">
        <Icon name="lucide:users" class="text-rose-500" />
        <h2 class="font-semibold text-lg">{{ $t('truth.publicList') }}</h2>
      </div>
      
      <div class="grid gap-4">
        <div 
          v-for="a in publicList" 
          :key="a.id" 
          class="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow"
        >
          <div class="flex items-center gap-2 mb-2 text-sm text-gray-500 dark:text-gray-400">
            <UAvatar :alt="a.user?.nickname?.[0] || '?'" size="2xs" class="bg-gray-100 dark:bg-gray-700" />
            <span class="font-medium text-gray-900 dark:text-gray-300">{{ a.user?.nickname || $t('app.anonymous') }}</span>
            <span>·</span>
            <span>{{ formatDate(a.createdAt) }}</span>
          </div>
          
          <h4 class="font-medium text-rose-600 dark:text-rose-400 mb-2">{{ a.question?.title }}</h4>
          <p class="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">{{ a.content }}</p>
        </div>
      </div>
      
      <div v-if="publicList.length === 0" class="text-center py-10 text-gray-500">
        {{ $t('truth.noPublicAnswers') }}
      </div>

      <div class="flex justify-center pt-4" v-if="nextCursor">
        <UButton variant="outline" :loading="loadingMore" @click="loadMore" class="rounded-full px-6">
          {{ $t('truth.loadMore') }}
        </UButton>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
definePageMeta({ layout: 'default' })
const { t, locale } = useI18n()
const showForm = ref(false)
const currentQuestion = ref<{ id: string; title: string } | null>(null)
const reply = ref('')
const isPublic = ref(false)
const submitting = ref(false)
const publicList = ref<{
  id: string
  content: string
  createdAt: string
  user?: { nickname: string | null }
  question?: { title: string }
}[]>([])
const nextCursor = ref<string | null>(null)
const loadingMore = ref(false)

const dateLocale = computed(() => (locale.value === 'zh' ? 'zh-CN' : 'en-US'))

function formatDate(s: string) {
  const d = new Date(s)
  // 简化时间显示
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  if (diff < 1000 * 60) return t('common.justNow')
  if (diff < 1000 * 60 * 60) return t('common.minutesAgo', { n: Math.floor(diff / (1000 * 60)) })
  if (diff < 1000 * 60 * 60 * 24) return t('common.hoursAgo', { n: Math.floor(diff / (1000 * 60 * 60)) })
  return d.toLocaleDateString(dateLocale.value, { month: 'short', day: 'numeric' })
}

async function drawQuestion() {
  try {
    const list = await $fetch<{ id: string; title: string }[]>('/api/truth/questions?limit=1')
    if (list?.length) {
      currentQuestion.value = list[0]
      reply.value = ''
      showForm.value = true
    } else {
      useToast().add({ title: t('truth.noQuestions'), color: 'warning' })
    }
  } catch {
    useToast().add({ title: t('truth.pleaseLogin'), color: 'warning' })
    await navigateTo('/login')
  }
}

async function submitAnswer() {
  if (!currentQuestion.value || !reply.value.trim()) return
  submitting.value = true
  try {
    await $fetch('/api/truth/answer', {
      method: 'POST',
      body: {
        questionId: currentQuestion.value.id,
        content: reply.value.trim(),
        isPublic: isPublic.value,
      },
    })
    useToast().add({ title: t('truth.submitted') })
    if (isPublic.value) {
      publicList.value = []
      nextCursor.value = null
      await fetchPublic()
    }
    showForm.value = false
  } catch (e: unknown) {
    useToast().add({ title: (e as Error).message || t('truth.submitFailed'), color: 'error' })
  } finally {
    submitting.value = false
  }
}

async function fetchPublic() {
  const res = await $fetch<{ list: typeof publicList.value; nextCursor: string | null }>('/api/truth/answers')
  publicList.value = res.list
  nextCursor.value = res.nextCursor
}

async function loadMore() {
  if (!nextCursor.value) return
  loadingMore.value = true
  try {
    const res = await $fetch<{ list: typeof publicList.value; nextCursor: string | null }>(
      `/api/truth/answers?cursor=${nextCursor.value}`
    )
    publicList.value.push(...res.list)
    nextCursor.value = res.nextCursor
  } finally {
    loadingMore.value = false
  }
}

onMounted(fetchPublic)
</script>

<style scoped>
.scale-enter-active,
.scale-leave-active {
  transition: all 0.3s ease;
}

.scale-enter-from,
.scale-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>
