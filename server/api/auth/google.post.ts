import { prisma } from '~~/server/utils/prisma'
import { signToken, setAuthCookie } from '~~/server/utils/auth'

interface GoogleTokenInfo {
  sub: string
  aud?: string
  email?: string
  name?: string
  picture?: string
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const clientId = config.public?.googleClientId as string
  if (!clientId) {
    throw createError({ statusCode: 503, message: 'Google 登录未配置' })
  }
  const body = await readBody<{ id_token: string }>(event)
  const idToken = body?.id_token?.trim()
  if (!idToken) {
    throw createError({ statusCode: 400, message: '缺少 id_token' })
  }
  const url = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
  const payload = await $fetch<GoogleTokenInfo>(url).catch((e) => {
    console.error('Google tokeninfo error', e)
    return null
  })
  if (!payload?.sub) {
    throw createError({ statusCode: 400, message: 'Google 授权失败，请重试' })
  }
  if (payload.aud && payload.aud !== clientId) {
    throw createError({ statusCode: 400, message: 'Token 与当前应用不匹配' })
  }
  const nickname = payload.name ?? payload.email ?? 'Google 用户'
  const avatar = payload.picture ?? null
  let user = await prisma.user.findUnique({ where: { googleId: payload.sub } })
  if (!user) {
    user = await prisma.user.create({
      data: {
        googleId: payload.sub,
        nickname,
        avatar,
        isAnonymous: false,
      },
    })
  } else {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { nickname, avatar },
    })
  }
  const token = await signToken(user.id, false)
  setAuthCookie(event, token)
  return {
    id: user.id,
    nickname: user.nickname,
    avatar: user.avatar,
    isAnonymous: user.isAnonymous,
  }
})
