import { prisma } from '~~/server/utils/prisma'
import { signToken, setAuthCookie } from '~~/server/utils/auth'

interface WechatTokenRes {
  access_token: string
  openid: string
  scope?: string
}

interface WechatUserInfo {
  openid: string
  nickname: string
  headimgurl?: string
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const appId = config.weixinAppId as string
  const appSecret = config.weixinAppSecret as string
  if (!appId || !appSecret) {
    throw createError({ statusCode: 503, message: '微信登录未配置' })
  }
  const body = await readBody<{ code: string }>(event)
  if (!body?.code) {
    throw createError({ statusCode: 400, message: '缺少 code' })
  }
  const tokenUrl = `https://api.weixin.qq.com/sns/oauth2/access_token?appid=${appId}&secret=${appSecret}&code=${body.code}&grant_type=authorization_code`
  const tokenRes = await $fetch<WechatTokenRes>(tokenUrl).catch((e) => {
    console.error('Wechat token error', e)
    return null
  })
  if (!tokenRes?.access_token || !tokenRes?.openid) {
    throw createError({ statusCode: 400, message: '微信授权失败，请重试' })
  }
  const userInfoUrl = `https://api.weixin.qq.com/sns/userinfo?access_token=${tokenRes.access_token}&openid=${tokenRes.openid}&lang=zh_CN`
  const userInfo = await $fetch<WechatUserInfo>(userInfoUrl).catch(() => null)
  const nickname = userInfo?.nickname ?? '微信用户'
  const avatar = userInfo?.headimgurl ?? null
  let user = await prisma.user.findUnique({ where: { openId: tokenRes.openid } })
  if (!user) {
    user = await prisma.user.create({
      data: {
        openId: tokenRes.openid,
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
