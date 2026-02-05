<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col transition-colors selection:bg-primary-100 dark:selection:bg-primary-900 selection:text-primary-700 dark:selection:text-primary-300">
    <!-- 顶部装饰背景 -->
    <div class="fixed inset-0 z-0 pointer-events-none">
      <div class="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div class="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary-400 opacity-20 blur-[100px] dark:bg-primary-500/30"></div>
      <div class="absolute right-0 top-0 -z-10 h-[310px] w-[310px] rounded-full bg-indigo-400 opacity-20 blur-[100px] dark:bg-indigo-500/30"></div>
    </div>

    <header class="sticky top-0 z-50 border-b border-gray-200/60 dark:border-gray-800/60 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md supports-[backdrop-filter]:bg-white/60">
      <div class="container mx-auto px-4 h-16 flex items-center justify-between max-w-5xl">
        <NuxtLink to="/" class="group flex items-center gap-2 font-bold text-xl text-gray-900 dark:text-white hover:opacity-90 transition-opacity cursor-pointer">
          <div class="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center text-white shadow-lg shadow-primary-500/30 group-hover:scale-105 transition-transform">
            <Icon name="lucide:message-circle" class="text-lg" />
          </div>
          <span class="tracking-tight">{{ $t('app.title') }}</span>
        </NuxtLink>
        
        <nav class="hidden md:flex items-center gap-1 bg-gray-100/50 dark:bg-gray-800/50 p-1 rounded-full border border-gray-200/50 dark:border-gray-700/50 backdrop-blur-sm">
          <NuxtLink 
            v-for="link in navLinks" 
            :key="link.to"
            :to="link.to" 
            class="px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-white dark:hover:bg-gray-700 cursor-pointer"
            active-class="bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>

        <div class="flex items-center gap-3">
          <UDropdownMenu :items="localeMenu" :content="{ side: 'bottom', align: 'end' }">
            <template #default="{ open }">
              <UButton
                variant="ghost"
                color="gray"
                size="md"
                class="rounded-full min-w-10 min-h-10 p-2.5 [&_svg]:size-6 cursor-pointer"
                icon="i-lucide-languages"
                :aria-label="open ? undefined : $t('app.localeSwitch')"
              />
            </template>
            <template #item-trailing="{ item }">
              <Icon v-if="item.selected" name="lucide:check" class="size-5 text-primary-500" />
            </template>
          </UDropdownMenu>
          
          <div class="h-4 w-px bg-gray-200 dark:bg-gray-800 hidden sm:block"></div>

          <template v-if="user">
            <UDropdownMenu :items="userMenu" :content="{ side: 'bottom', align: 'end', class: '[&_[data-slot=item]]:justify-center [&_[data-slot=item]]:items-center [&_[data-slot=item]]:text-center' }">
              <UButton variant="ghost" color="gray" class="rounded-full gap-2 px-2 cursor-pointer">
                <UAvatar :alt="user.nickname || 'A'" size="xs" class="bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300" />
                <span class="text-sm font-medium hidden sm:inline-block max-w-[100px] truncate">{{ user.nickname || $t('app.anonymous') }}</span>
              </UButton>
            </UDropdownMenu>
          </template>
          <template v-else>
            <UButton size="sm" to="/login" icon="i-lucide-log-in" class="cursor-pointer">{{ $t('app.login') }}</UButton>
          </template>
        </div>
      </div>
    </header>

    <main class="flex-1 container mx-auto px-4 py-8 max-w-5xl relative z-10">
      <slot />
    </main>

    <footer class="border-t border-gray-200/60 dark:border-gray-800/60 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm mt-auto relative z-10">
      <div class="container mx-auto px-4 py-3 max-w-5xl flex flex-col sm:flex-row justify-between items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <p>&copy; {{ new Date().getFullYear() }} {{ $t('app.title') }}</p>
        <div class="flex items-center gap-4">
          <NuxtLink to="/terms" class="hover:text-primary-500 transition-colors cursor-pointer">{{ $t('app.footerTerms') }}</NuxtLink>
          <NuxtLink to="/privacy" class="hover:text-primary-500 transition-colors cursor-pointer">{{ $t('app.footerPrivacy') }}</NuxtLink>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
const { locale, setLocale, t } = useI18n()

// 状态管理
const user = ref<{ id: string; nickname: string | null; avatar: string | null; isAnonymous?: boolean } | null>(null)

// 导航链接
const navLinks = computed(() => [
  { to: '/game', label: t('app.nav.game') },
  { to: '/truth', label: t('app.nav.truth') },
  { to: '/whisper', label: t('app.nav.whisper') }
])

// 语言菜单
const localeOptions = [
  { code: 'zh', name: '中文' },
  { code: 'en', name: 'English' },
]

const localeMenu = computed(() => [
  localeOptions.map((l) => ({
    label: l.name,
    selected: l.code === locale.value,
    onSelect: () => setLocale(l.code as 'zh' | 'en'),
  }))
])

// 用户菜单
const userMenu = computed(() => [
  [{
    label: user.value?.nickname || t('app.anonymous'),
    disabled: true,
    avatar: {
      alt: user.value?.nickname?.[0] || 'A',
      size: '2xs'
    }
  }],
  [{
    label: t('game.myCreated'),
    icon: 'i-lucide-list-plus',
    onSelect: () => navigateTo('/game/created')
  }, {
    label: t('game.myPlayed'),
    icon: 'i-lucide-clipboard-list',
    onSelect: () => navigateTo('/game/played')
  }],
  [{
    label: t('app.logout'),
    icon: 'i-lucide-log-out',
    onSelect: logout
  }]
])

async function fetchUser() {
  try {
    const data = await $fetch<typeof user.value>('/api/auth/me')
    user.value = data
  } catch {
    user.value = null
  }
}

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  user.value = null
  await navigateTo('/')
}

// 路由变化时拉取用户（immediate: true 替代 onMounted，避免刷新时 onMounted + watch 各触发一次导致请求两次）
const route = useRoute()
watch(() => route.path, fetchUser, { immediate: true })
</script>
