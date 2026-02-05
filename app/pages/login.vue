<template>
  <div class="flex flex-col items-center justify-center min-h-[70vh] py-8">
    <UCard class="w-full max-w-md shadow-xl border-t-4 border-t-primary-500 dark:border-t-primary-400">
      <template #header>
        <div class="text-center">
          <div class="mx-auto w-12 h-12 bg-primary-100 dark:bg-primary-900/50 rounded-full flex items-center justify-center mb-3 text-primary-600 dark:text-primary-400">
            <Icon name="lucide:user" class="text-2xl" />
          </div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ $t('login.title') }}</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('login.subtitle') }}</p>
        </div>
      </template>

      <div class="space-y-6 px-2">
        <!-- 匿名登录：昵称步骤 -->
        <template v-if="showAnon">
          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <label class="text-sm font-medium text-gray-700 dark:text-gray-300 shrink-0">
                {{ $t('login.nicknameLabel') }}
              </label>
              <UInput
                v-model="nickname"
                :placeholder="$t('login.nicknamePlaceholder')"
                size="lg"
                icon="i-lucide-smile"
                class="flex-1 min-w-0"
                :ui="{ icon: { trailing: { pointer: '' } } }"
                @keydown.enter="loginAnonymous"
              />
            </div>
            
            <div class="flex flex-col gap-3 pt-2">
              <UButton
                block
                size="lg"
                class="cursor-pointer"
                :loading="anonLoading"
                @click="loginAnonymous"
              >
                {{ $t('login.confirmLogin') }}
              </UButton>
              <UButton
                block
                variant="ghost"
                size="sm"
                class="cursor-pointer"
                :disabled="anonLoading"
                @click="showAnon = false"
                icon="i-lucide-arrow-left"
              >
                {{ $t('login.back') }}
              </UButton>
            </div>
          </div>
        </template>
        
        <!-- 选择登录方式 -->
        <template v-else>
          <div class="space-y-3">
            <div v-if="weixinAppId">
              <UButton
                block
                size="lg"
                color="green"
                variant="soft"
                class="cursor-pointer"
                :loading="wechatLoading"
                @click="loginWechat"
                icon="i-lucide-message-circle"
              >
                {{ $t('login.wechat') }}
              </UButton>
            </div>

            <div v-if="googleClientId" class="relative">
               <div class="absolute inset-0 flex items-center" aria-hidden="true">
                <div class="w-full border-t border-gray-200 dark:border-gray-700"></div>
              </div>
              <div class="relative flex justify-center text-sm">
                <span class="px-2 bg-white dark:bg-gray-900 text-gray-500">{{ $t('login.orContinueWith') }}</span>
              </div>
            </div>

            <div v-if="googleClientId" ref="googleBtnRef" class="flex items-center justify-center min-h-[44px] w-full" />
            
            <div class="relative my-4">
              <div class="absolute inset-0 flex items-center" aria-hidden="true">
                <div class="w-full border-t border-gray-200 dark:border-gray-700"></div>
              </div>
              <div class="relative flex justify-center text-sm">
                <span class="px-2 bg-white dark:bg-gray-900 text-gray-500">{{ $t('login.or') }}</span>
              </div>
            </div>

            <UButton
              block
              variant="outline"
              size="lg"
              class="cursor-pointer"
              @click="showAnon = true"
              icon="i-lucide-user-secret"
            >
              {{ $t('login.anonymous') }}
            </UButton>
          </div>
        </template>
      </div>

      <template #footer>
        <p class="text-xs text-center text-gray-500 dark:text-gray-400">
          {{ $t('login.footerAgreePrefix') }}
          <NuxtLink to="/terms" class="text-primary-500 hover:underline cursor-pointer">{{ $t('app.footerTerms') }}</NuxtLink>
          {{ $t('login.footerAgreeAnd') }}
          <NuxtLink to="/privacy" class="text-primary-500 hover:underline cursor-pointer">{{ $t('app.footerPrivacy') }}</NuxtLink>
          {{ $t('login.footerAgreeSuffix') }}
        </p>
      </template>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
definePageMeta({ layout: 'default' })
const { t } = useI18n()
const route = useRoute()
const config = useRuntimeConfig()
const weixinAppId = config.public?.weixinAppId as string | undefined

function getRedirectTarget() {
  const r = route.query.redirect
  if (typeof r !== 'string' || !r.startsWith('/')) return '/'
  return r
}
const googleClientId = config.public?.googleClientId as string | undefined

const wechatLoading = ref(false)
const googleLoading = ref(false)
const anonLoading = ref(false)
const showAnon = ref(false)
const nickname = ref('')

function loginWechat() {
  if (!weixinAppId) {
    useToast().add({ title: t('login.wechatNotConfigured'), color: 'warning' })
    return
  }
  wechatLoading.value = true
  const redirectUri = encodeURIComponent(
    typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : ''
  )
  const state = Math.random().toString(36).slice(2)
  window.location.href = `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${weixinAppId}&redirect_uri=${redirectUri}&response_type=code&scope=snsapi_userinfo&state=${state}#wechat_redirect`
}

const googleBtnRef = ref<HTMLElement | null>(null)

async function initGoogleButton() {
  if (!googleClientId || typeof window === 'undefined' || !googleBtnRef.value) return
  await loadGoogleScript()
  const g = (window as unknown as { google?: { accounts: { id: { initialize: (c: unknown) => void; renderButton: (el: HTMLElement, opts: unknown) => void } } } }).google
  if (!g?.accounts?.id) return
  g.accounts.id.initialize({
    client_id: googleClientId,
    callback: async (res: { credential?: string }) => {
      if (!res?.credential) return
      googleLoading.value = true
      try {
        await $fetch('/api/auth/google', { method: 'POST', body: { id_token: res.credential } })
        await navigateTo(getRedirectTarget())
      } catch (e: unknown) {
        useToast().add({ title: (e as Error).message || t('login.googleNotConfigured'), color: 'error' })
      } finally {
        googleLoading.value = false
      }
    },
    auto_select: false,
  })
  g.accounts.id.renderButton(googleBtnRef.value, { type: 'standard', size: 'large', width: '100%', text: 'signin_with', shape: 'pill' })
}

function loadGoogleScript(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve()
      return
    }
    if ((window as unknown as { __googleScriptLoaded?: boolean }).__googleScriptLoaded) {
      resolve()
      return
    }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = () => {
      (window as unknown as { __googleScriptLoaded?: boolean }).__googleScriptLoaded = true
      resolve()
    }
    script.onerror = () => resolve()
    document.head.appendChild(script)
  })
}

onMounted(() => {
  initGoogleButton()
})

async function loginAnonymous() {
  anonLoading.value = true
  try {
    await $fetch('/api/auth/anonymous', {
      method: 'POST',
      body: { nickname: nickname.value?.trim() || undefined },
    })
    await navigateTo(getRedirectTarget())
  } catch (e: unknown) {
    useToast().add({ title: (e as Error).message || t('game.errors.submitFailed'), color: 'error' })
  } finally {
    anonLoading.value = false
  }
}
</script>
