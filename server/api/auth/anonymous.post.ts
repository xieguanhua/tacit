import { prisma } from '~~/server/utils/prisma'
import { signToken, setAuthCookie } from '~~/server/utils/auth'
import { randomUUID } from 'crypto'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ nickname?: string }>(event).catch(() => ({}))
  const guestId = randomUUID()
  const user = await prisma.user.create({
    data: {
      guestId,
      isAnonymous: true,
      nickname: body?.nickname?.trim() || `匿名${guestId.slice(0, 6)}`,
    },
  })
  const token = await signToken(user.id, true)
  setAuthCookie(event, token)
  return {
    id: user.id,
    nickname: user.nickname,
    avatar: user.avatar,
    isAnonymous: user.isAnonymous,
  }
})
