<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>

<style>
/* 全局样式：柔和背景与过渡 */
html {
  scroll-behavior: smooth;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}

body {
  -webkit-font-smoothing: antialiased;
  background-color: var(--color-neutral-50);
  color: var(--color-neutral-900);
}
.dark body {
  background-color: var(--color-neutral-950);
  color: var(--color-neutral-100);
}

/* 所有可点击元素显示手型光标 */
button:not(:disabled),
[type="button"]:not(:disabled),
[type="submit"]:not(:disabled),
a,
[role="button"]:not([aria-disabled="true"]) {
  cursor: pointer;
}
button:disabled,
[aria-disabled="true"] {
  cursor: not-allowed;
}

/* 页面过渡动画 */
.page-enter-active,
.page-leave-active {
  transition: all 0.3s ease-in-out;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

/* 布局过渡动画 */
.layout-enter-active,
.layout-leave-active {
  transition: all 0.3s;
}
.layout-enter-from,
.layout-leave-to {
  opacity: 0;
  filter: blur(1rem);
}

/* 登录页卡片 */
.login-card {
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
}
.dark .login-card {
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
}
</style>
