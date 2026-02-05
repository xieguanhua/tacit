<template>
  <div class="space-y-6 max-w-2xl mx-auto text-center pb-6">
    <h1 class="text-2xl font-bold">{{ $t('game.result.title') }}</h1>

    <!-- 分享链接（仅创作者可见） -->
    <UCard v-if="isCreator" class="border-t-4 border-t-primary-500 text-center">
      <template #header>
        <span class="text-lg font-semibold">{{ $t('game.result.shareLink') }}</span>
      </template>
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-3">{{ $t('game.result.shareLinkHint') }}</p>
      <div class="flex items-center gap-2 justify-center">
        <input
          :value="shareUrl"
          readonly
          class="flex-1 max-w-md px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-mono text-gray-700 dark:text-gray-300 focus:outline-none cursor-pointer"
          @click="copyLink"
        />
        <UButton color="primary" variant="soft" icon="i-lucide-copy" size="lg" @click="copyLink">
          {{ $t('game.room.copy') }}
        </UButton>
      </div>
    </UCard>

    <!-- 非创作者：我和作者的默契报告（双头像 + 红色大爱心/分数 + 头像下搞笑文案 + 两按钮） -->
    <UCard v-if="!isCreator && reportScore != null && reportLeft && reportRight" class="text-center overflow-hidden">
      <template #header>
        <span class="text-lg font-semibold">{{ $t('game.result.myMatchReport') }}</span>
      </template>
      <div class="flex items-center justify-center gap-4 sm:gap-8 py-4">
        <div class="flex flex-col items-center gap-2">
          <UAvatar :alt="reportLeft?.nickname ?? ''" :src="reportLeft?.avatar ?? undefined" size="xl" />
          <span class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ reportLeft?.nickname || $t('app.anonymous') }}</span>
        </div>
        <div class="flex flex-col items-center">
          <!-- 爱心：Canvas 绘制轮廓 + 内部波浪填充（参考水装瓶动画） -->
          <div class="heart-container relative inline-flex items-center justify-center w-[68px] h-[68px] sm:w-[76px] sm:h-[76px]">
            <canvas
              ref="heartCanvas"
              class="heart-canvas w-full h-full"
              width="116"
              height="116"
              aria-hidden="true"
            />
          </div>
        </div>
        <div class="flex flex-col items-center gap-2">
          <UAvatar :alt="reportRight?.nickname ?? ''" :src="reportRight?.avatar ?? undefined" size="xl" />
          <span class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ reportRight?.nickname || $t('app.anonymous') }}</span>
        </div>
      </div>
      <!-- 头像下方：搞笑文案单独一行 -->
      <p class="text-sm font-medium text-primary-600 dark:text-primary-400 px-4 pb-2">{{ matchCopy(reportScore) }}</p>
      <!-- 两个按钮：去出题、重新答题，间距紧凑 -->
      <div class="flex flex-row gap-2 justify-center pt-2 border-t border-gray-100 dark:border-gray-800">
        <UButton to="/game" size="md" icon="i-lucide-plus-circle">
          {{ $t('game.result.createQuiz') }}
        </UButton>
        <UButton :to="`/game/join/${code}`" variant="outline" size="md" icon="i-lucide-refresh-cw">
          {{ $t('game.result.playAgain') }}
        </UButton>
      </div>
    </UCard>

    <!-- 已答题人数（不含自己） -->
    <p v-if="!loading && answeredCount != null" class="text-sm font-medium text-primary-600 dark:text-primary-400">
      {{ $t('game.result.answeredCount', { n: Math.max(0, answeredCount - 1) }) }}
    </p>

    <div v-if="loading" class="py-8">{{ $t('game.loading') }}</div>

    <!-- 已结束：默契度对比（创作者看完整卡片，非创作者已在上面报告区看过分数） -->
    <template v-else-if="result">
      <UCard :class="isCreator ? 'text-center' : ''">
        <template v-if="isCreator" #header>
          <div class="space-y-1">
            <span class="text-lg font-semibold">{{ $t('game.result.matchScore') }} {{ result.matchRate }}%</span>
            <p class="text-sm font-medium text-primary-600 dark:text-primary-400">{{ matchCopy(result.matchRate) }}</p>
            <p v-if="result.matches?.length" class="text-sm font-medium text-gray-700 dark:text-gray-300">
              {{ $t('game.result.youMatched', { n: matchCount }) }}
            </p>
            <p class="text-sm text-neutral-500">
              {{ result.users?.map((u: { nickname: string | null }) => u.nickname).filter(Boolean).join(' & ') || '' }}
            </p>
          </div>
        </template>
        <ul class="space-y-3 text-left" :class="{ 'mt-4': isCreator }">
          <li
            v-for="m in result.matches"
            :key="m.questionId"
            class="flex items-center gap-2 rounded-lg border p-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            :class="m.match ? 'bg-success-50 dark:bg-success-950' : 'bg-neutral-50 dark:bg-neutral-900'"
            @click="openMatchDetail(m)"
          >
            <span class="shrink-0">{{ m.match ? '✓' : '✗' }}</span>
            <div class="min-w-0 flex-1">
              <p class="font-medium">{{ locale === 'en' && m.titleEn ? m.titleEn : m.title }}</p>
              <p class="text-sm text-neutral-500">{{ $t('game.result.answerLabel', { a: m.content1, b: m.content2 }) }}</p>
            </div>
          </li>
        </ul>
      </UCard>
    </template>

    <!-- 未结束：默契排行榜（不含作者，按答对数量排序） -->
    <template v-else-if="answersView && answersView.allUserAnswers?.length">
      <UCard class="text-left">
        <template #header>
          <span class="text-lg font-semibold">{{ $t('game.result.matchRanking') }}</span>
        </template>
        <ul class="space-y-2">
          <li
            v-for="(u, rank) in answersView.allUserAnswers"
            :key="u.userId"
            class="rounded-lg border p-3 cursor-pointer hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors flex items-center gap-3"
            @click="openRankUserModal(u)"
          >
            <UAvatar :alt="u.nickname ?? ''" :src="u.avatar ?? undefined" size="md" />
            <div class="min-w-0 flex-1 text-left">
              <p class="font-medium text-gray-900 dark:text-gray-100">{{ u.nickname || $t('app.anonymous') }}</p>
              <p class="text-sm text-primary-600 dark:text-primary-400">{{ matchCopy(matchScore(u.matchCount, u.totalQuestions)) }}</p>
            </div>
            <div class="shrink-0 text-right">
              <p class="text-sm font-medium text-primary-600 dark:text-primary-400">
                {{ $t('game.result.matchScoreShort', { score: matchScore(u.matchCount, u.totalQuestions) }) }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-400">{{ $t('game.result.matchedOutOf', { n: u.matchCount, total: u.totalQuestions }) }}</p>
            </div>
          </li>
        </ul>
      </UCard>
    </template>

    <!-- 无数据或未答题 -->
    <p v-else class="text-neutral-500 dark:text-neutral-400">{{ $t('game.result.waitOrNoAccess') }}</p>

    <!-- 底部吸底：回到首页 -->
    <div class="sticky bottom-6 mt-6 flex justify-center z-10">
      <UButton to="/" size="lg" icon="i-lucide-home" class="shadow-lg">
        {{ $t('game.result.backHome') }}
      </UButton>
    </div>

    <!-- 弹窗：答题记录（含选项与选对了 X 题） -->
    <UModal v-model:open="detailModalOpen" :ui="{ width: 'max-w-lg' }">
      <template #body>
        <div class="p-4 text-left">
          <h3 class="text-lg font-semibold mb-2">{{ $t('game.result.answerRecord') }}</h3>
          <p v-if="detailUserLabel" class="text-sm text-gray-500 mb-1">{{ detailUserLabel }}</p>
          <p class="text-sm font-medium text-primary-600 dark:text-primary-400 mb-4">
            {{ $t('game.result.matchScoreAndCopy', { score: detailScore, copy: matchCopy(detailScore) }) }}
          </p>
          <p class="text-xs text-gray-500">{{ $t('game.result.matchedCount', { n: detailMatchCount }) }}</p>
          <ul v-if="detailItems.length" class="space-y-3">
            <li
              v-for="(a, i) in detailItems"
              :key="a.questionId"
              class="rounded-lg border p-3"
              :class="a.matched ? 'bg-success-50 dark:bg-success-950/30 border-success-200 dark:border-success-800' : 'bg-gray-50 dark:bg-gray-800/50'"
            >
              <p class="font-medium text-gray-900 dark:text-gray-100">
                {{ i + 1 }}. {{ locale === 'en' && a.questionTitleEn ? a.questionTitleEn : a.questionTitle }}
              </p>
              <p v-if="optionTexts(a)" class="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {{ optionTexts(a) }}
              </p>
              <p class="text-sm mt-1">
                <span class="text-gray-700 dark:text-gray-300">{{ $t('game.result.selected') }}：</span>
                <span class="font-medium">{{ a.content }}</span>
                <span v-if="a.matched" class="ml-2 text-success-600 dark:text-success-400">✓ {{ $t('game.result.correct') }}</span>
                <span v-else class="ml-2 text-neutral-500">✗</span>
              </p>
            </li>
          </ul>
        </div>
      </template>
    </UModal>

    <!-- 弹窗：已结束时的单条对比 -->
    <UModal v-model:open="matchModalOpen" :ui="{ width: 'max-w-lg' }">
      <template #body>
        <div class="p-4 text-left">
          <template v-if="matchDetail">
            <h3 class="text-lg font-semibold mb-2">{{ locale === 'en' && matchDetail.titleEn ? matchDetail.titleEn : matchDetail.title }}</h3>
            <p class="text-sm text-gray-600 dark:text-gray-400">{{ $t('game.result.answerLabel', { a: matchDetail.content1, b: matchDetail.content2 }) }}</p>
          </template>
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })
const { t, locale } = useI18n()
const route = useRoute()
const code = computed(() => route.params.code as string)
const result = ref<{
  matchRate: number
  isCreator?: boolean
  users?: { nickname: string | null }[]
  myUser?: { nickname: string | null; avatar: string | null } | null
  otherUser?: { nickname: string | null; avatar: string | null } | null
  matches?: { questionId: string; title: string; titleEn?: string | null; content1: string; content2: string; match: boolean }[]
} | null>(null)
type AnswerRow = { questionId: string; questionTitle: string; questionTitleEn: string | null; content: string; options: string[]; optionsEn: string[] | null; matched: boolean }
const answersView = ref<{
  status: string
  answeredUserCount: number
  isCreator: boolean
  myMatchCount?: number
  myTotalQuestions?: number
  meInfo?: { nickname: string | null; avatar: string | null } | null
  creatorInfo?: { nickname: string | null; avatar: string | null } | null
  myAnswers: { questionId: string; questionTitle: string; questionTitleEn: string | null; content: string }[]
  allUserAnswers?: { userId: string; nickname: string | null; avatar: string | null; matchCount: number; totalQuestions: number; answers: AnswerRow[] }[]
} | null>(null)
const loading = ref(true)

const isCreator = computed(() => result.value?.isCreator ?? answersView.value?.isCreator ?? false)

const reportScore = computed(() => {
  if (result.value?.matchRate != null) return result.value.matchRate
  const v = answersView.value
  if (v?.myMatchCount != null && v?.myTotalQuestions != null) return matchScore(v.myMatchCount, v.myTotalQuestions)
  return null
})
const reportLeft = computed(() => result.value?.myUser ?? answersView.value?.meInfo ?? null)
const reportRight = computed(() => result.value?.otherUser ?? answersView.value?.creatorInfo ?? null)
const fillPercent = computed(() => Math.min(100, Math.max(0, reportScore.value ?? 0)))

const heartCanvas = ref<HTMLCanvasElement | null>(null)
let heartAnimId = 0
let heartStep = 0
let heartCurrentFill = 0.5

function drawHeartPath(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath()
  const points: { x: number; y: number }[] = []
  for (let t = 0; t <= Math.PI * 2; t += 0.02) {
    const px = 16 * Math.pow(Math.sin(t), 3)
    const py = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
    points.push({ x: x + px * size, y: y + py * size })
  }
  ctx.moveTo(points[0].x, points[0].y)
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y)
  ctx.closePath()
}

function drawHeartWave(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  fillHeight: number,
  offset: number,
  color: string,
  opacity: number,
  amplitude: number
) {
  ctx.fillStyle = color
  ctx.globalAlpha = opacity
  ctx.beginPath()
  const frequency = 0.015
  ctx.moveTo(0, height)
  for (let x = 0; x <= width; x++) {
    const y = Math.sin(x * frequency + offset) * amplitude + fillHeight
    ctx.lineTo(x, y)
  }
  ctx.lineTo(width, height)
  ctx.lineTo(0, height)
  ctx.closePath()
  ctx.fill()
  ctx.globalAlpha = 1
}

function drawHeart() {
  const canvas = heartCanvas.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const width = canvas.width
  const height = canvas.height
  const targetFill = (fillPercent.value ?? 0) / 100
  heartCurrentFill += (targetFill - heartCurrentFill) * 0.08
  heartStep += 0.06

  ctx.clearRect(0, 0, width, height)

  const cx = width / 2
  const cy = height / 2
  const size = 2.72

  // 背景爱心轮廓（留边距，避免上下左右被裁切）
  drawHeartPath(ctx, cx, cy, size)
  ctx.lineWidth = 1.8
  ctx.strokeStyle = '#ffb3c1'
  ctx.stroke()
  ctx.fillStyle = '#ffffff'
  ctx.fill()

  // 裁剪后只在爱心内画波浪
  ctx.save()
  drawHeartPath(ctx, cx, cy, size)
  ctx.clip()

  const fillHeight = height - heartCurrentFill * (height * 0.75) - 12
  drawHeartWave(ctx, width, height, fillHeight, heartStep, '#ff85a1', 0.6, 6)
  drawHeartWave(ctx, width, height, fillHeight, heartStep + 2, '#ff0055', 0.9, 7)

  ctx.restore()

  // 中间数字：水位没过中心用白字，否则用主题色（参考示例）
  const displayScore = Math.round(reportScore.value ?? 0)
  ctx.save()
  ctx.font = 'bold 18px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (fillHeight < cy) {
    ctx.fillStyle = '#ffffff'
    ctx.shadowColor = 'rgba(0, 0, 0, 0.25)'
    ctx.shadowBlur = 8
  } else {
    ctx.fillStyle = '#ff0055'
    ctx.shadowColor = 'rgba(255, 0, 85, 0.2)'
    ctx.shadowBlur = 4
  }
  ctx.fillText(String(displayScore), cx, cy)
  ctx.restore()

  heartAnimId = requestAnimationFrame(drawHeart)
}

function startHeartAnimation() {
  heartCurrentFill = (fillPercent.value ?? 0) / 100
  heartStep = 0
  drawHeart()
}

function stopHeartAnimation() {
  if (heartAnimId) cancelAnimationFrame(heartAnimId)
  heartAnimId = 0
}

const shareUrl = computed(() => {
  if (typeof window === 'undefined') return ''
  return `${window.location.origin}/game/join/${code.value}`
})

const answeredCount = ref<number | null>(null)
const matchCount = computed(() =>
  result.value?.matches?.filter((m) => m.match).length ?? 0
)

const detailModalOpen = ref(false)
const detailItems = ref<AnswerRow[]>([])
const detailUserLabel = ref('')
const detailMatchCount = ref<number>(0)
const detailTotalQuestions = ref<number>(0)

function matchScore(matchCount: number, totalQuestions: number): number {
  if (!totalQuestions) return 0
  return Math.round((matchCount / totalQuestions) * 100)
}

const detailScore = computed(() => matchScore(detailMatchCount.value, detailTotalQuestions.value))

function matchCopy(score: number): string {
  if (score >= 100) return t('game.result.matchCopy100')
  if (score >= 90) return t('game.result.matchCopy90')
  if (score >= 75) return t('game.result.matchCopy75')
  if (score >= 50) return t('game.result.matchCopy50')
  if (score >= 25) return t('game.result.matchCopy25')
  return t('game.result.matchCopy0')
}

function optionTexts(a: AnswerRow): string {
  const opts = (locale.value === 'en' && a.optionsEn?.length ? a.optionsEn : a.options) ?? []
  if (!opts.length) return ''
  return opts.map((opt: string, i: number) => `${i + 1}. ${opt}`).join('  ')
}
const matchModalOpen = ref(false)
const matchDetail = ref<{ title: string; titleEn?: string | null; content1: string; content2: string } | null>(null)

function openRankUserModal(u: { userId: string; nickname: string | null; matchCount: number; totalQuestions: number; answers: AnswerRow[] }) {
  if (!isCreator.value && u.answers.length === 0) {
    useToast().add({ title: t('game.result.onlyCreatorCanViewDetail'), color: 'neutral' })
    return
  }
  detailItems.value = u.answers
  detailUserLabel.value = u.nickname ? t('game.result.userAnswersLabel', { name: u.nickname }) : ''
  detailMatchCount.value = u.matchCount
  detailTotalQuestions.value = u.totalQuestions
  detailModalOpen.value = true
}

function openMatchDetail(m: { title: string; titleEn?: string | null; content1: string; content2: string }) {
  matchDetail.value = m
  matchModalOpen.value = true
}

function copyLink() {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    navigator.clipboard.writeText(shareUrl.value)
    useToast().add({ title: t('common.copySuccess') })
  }
}

watch(
  [heartCanvas, reportScore],
  ([canvas, score]) => {
    if (canvas && score != null) startHeartAnimation()
    else stopHeartAnimation()
  },
  { immediate: true }
)
onUnmounted(stopHeartAnimation)

onMounted(async () => {
  try {
    result.value = await $fetch(`/api/game/room/${code.value}/result`)
    if (result.value?.users?.length) answeredCount.value = result.value.users.length
  } catch {
    result.value = null
    try {
      const view = await $fetch<typeof answersView.value>(`/api/game/room/${code.value}/answers-view`)
      answersView.value = view
      answeredCount.value = view.answeredUserCount
    } catch {
      answersView.value = null
      try {
        const room = await $fetch<{ answeredUserCount: number }>(`/api/game/room/${code.value}`)
        answeredCount.value = room.answeredUserCount
      } catch {
        answeredCount.value = null
      }
    }
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.heart-canvas {
  display: block;
  filter: drop-shadow(0 8px 20px rgba(255, 0, 85, 0.3));
}
</style>
