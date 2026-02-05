<template>
  <div class="grid lg:grid-cols-12 gap-8 py-6">
    <!-- Header -->
    <div class="lg:col-span-12 text-center mb-4">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-3">
        <span class="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-500">
          <Icon name="lucide:message-square-dashed" class="text-2xl" />
        </span>
        {{ $t('whisper.title') }}
      </h1>
    </div>

    <!-- 左侧：私信 -->
    <div class="lg:col-span-7 space-y-6">
      <UCard class="h-full flex flex-col border-t-4 border-t-indigo-500 shadow-lg">
        <template #header>
          <div class="flex items-center gap-2">
            <Icon name="lucide:send" class="text-indigo-500" />
            <h2 class="font-semibold text-lg">{{ $t('whisper.dm') }}</h2>
          </div>
        </template>
        
        <div class="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl mb-4 border border-dashed border-gray-200 dark:border-gray-700">
          <p class="text-sm text-gray-500 mb-3 flex items-center gap-1">
            <Icon name="lucide:info" class="w-4 h-4" />
            {{ $t('whisper.dmHint') }}
          </p>
          <div class="flex flex-col gap-3">
            <div class="flex gap-2">
              <UInput v-model="receiverId" :placeholder="$t('whisper.receiverPlaceholder')" class="w-1/3" icon="i-lucide-at-sign" />
              <UInput v-model="dmContent" :placeholder="$t('whisper.contentPlaceholder')" class="flex-1" />
            </div>
            <div class="flex justify-end">
              <UButton :loading="sending" @click="sendDm" color="indigo" icon="i-lucide-send" size="sm">{{ $t('whisper.send') }}</UButton>
            </div>
          </div>
        </div>

        <div class="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
          <transition-group name="list">
            <div 
              v-for="w in dmList" 
              :key="w.id" 
              class="flex flex-col gap-1 max-w-[85%]"
              :class="w.isMine ? 'ml-auto items-end' : 'mr-auto items-start'"
            >
              <div class="text-xs text-gray-400 px-1">
                {{ w.isMine ? $t('whisper.you') : (w.sender?.nickname || $t('app.anonymous')) }}
                <span v-if="!w.isMine">{{ $t('whisper.toLabel') }} {{ w.receiver?.nickname || $t('whisper.you') }}</span>
              </div>
              <div 
                class="px-4 py-2 rounded-2xl shadow-sm text-sm"
                :class="w.isMine 
                  ? 'bg-indigo-500 text-white rounded-br-sm' 
                  : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-sm'"
              >
                {{ w.content }}
              </div>
              <div class="text-[10px] text-gray-400 px-1 opacity-70">
                {{ formatDate(w.createdAt) }}
              </div>
            </div>
          </transition-group>
          <div v-if="dmList.length === 0" class="text-center py-10 text-gray-400 italic">
            {{ $t('whisper.noMessagesYet') }}
          </div>
        </div>
      </UCard>
    </div>

    <!-- 右侧：树洞 -->
    <div class="lg:col-span-5 space-y-6">
      <UCard class="h-full flex flex-col border-t-4 border-t-emerald-500 shadow-lg bg-emerald-50/30 dark:bg-emerald-900/5">
        <template #header>
          <div class="flex items-center gap-2">
            <Icon name="lucide:tree-pine" class="text-emerald-500" />
            <h2 class="font-semibold text-lg">{{ $t('whisper.treehole') }}</h2>
          </div>
        </template>
        
        <div class="space-y-3 mb-6">
          <UTextarea v-model="treeContent" :placeholder="$t('whisper.treeholePlaceholder')" :rows="3" class="bg-white dark:bg-gray-900" />
          <UButton :loading="sendingTree" @click="sendTree" block color="emerald" variant="soft">{{ $t('whisper.throwIn') }}</UButton>
        </div>

        <div class="space-y-3">
          <transition-group name="list">
            <div v-for="w in treeList" :key="w.id" class="bg-white dark:bg-gray-800 p-3 rounded-lg border border-emerald-100 dark:border-emerald-900/30 shadow-sm text-sm">
              <p class="text-gray-800 dark:text-gray-200 mb-2 leading-relaxed">{{ w.content }}</p>
              <div class="flex justify-end text-[10px] text-gray-400">
                {{ formatDate(w.createdAt) }}
              </div>
            </div>
          </transition-group>
        </div>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
definePageMeta({ layout: 'default' })
const { t, locale } = useI18n()
const receiverId = ref('')
const dmContent = ref('')
const treeContent = ref('')
const sending = ref(false)
const sendingTree = ref(false)
const dmList = ref<{ id: string; content: string; createdAt: string; isMine?: boolean; sender?: { nickname: string }; receiver?: { nickname: string } }[]>([])
const treeList = ref<{ id: string; content: string; createdAt: string }[]>([])

const dateLocale = computed(() => (locale.value === 'zh' ? 'zh-CN' : 'en-US'))
function formatDate(s: string) {
  const d = new Date(s)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  if (diff < 1000 * 60) return t('common.justNow')
  if (diff < 1000 * 60 * 60 * 24) return d.toLocaleTimeString(dateLocale.value, { hour: '2-digit', minute: '2-digit' })
  return d.toLocaleDateString(dateLocale.value)
}

async function sendDm() {
  if (!dmContent.value.trim()) return
  sending.value = true
  try {
    await $fetch('/api/whisper', {
      method: 'POST',
      body: {
        content: dmContent.value.trim(),
        receiverId: receiverId.value.trim() || undefined,
      },
    })
    dmContent.value = ''
    await fetchDm()
  } catch (e: unknown) {
    useToast().add({ title: (e as Error).message || t('whisper.sendFailed'), color: 'error' })
  } finally {
    sending.value = false
  }
}

async function sendTree() {
  if (!treeContent.value.trim()) return
  sendingTree.value = true
  try {
    await $fetch('/api/whisper', {
      method: 'POST',
      body: { content: treeContent.value.trim(), isGlobal: true },
    })
    treeContent.value = ''
    await fetchTree()
  } catch (e: unknown) {
    useToast().add({ title: (e as Error).message || t('whisper.sendFailed'), color: 'error' })
  } finally {
    sendingTree.value = false
  }
}

async function fetchDm() {
  try {
    const res = await $fetch<{ list: typeof dmList.value }>('/api/whisper')
    dmList.value = res.list
  } catch {
    dmList.value = []
  }
}

async function fetchTree() {
  try {
    const res = await $fetch<{ list: typeof treeList.value }>('/api/whisper?isGlobal=true')
    treeList.value = res.list
  } catch {
    treeList.value = []
  }
}

onMounted(() => {
  fetchDm()
  fetchTree()
})
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 4px;
}
.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #475569;
}

.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
</style>
