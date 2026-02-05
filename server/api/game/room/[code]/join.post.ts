import { prisma } from '~~/server/utils/prisma'
import { requireUser } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const code = getRouterParam(event, 'code')
  if (!code) throw createError({ statusCode: 400, message: '缺少 code' })
  const room = await prisma.gameRoom.findUnique({ where: { code } })
  if (!room) throw createError({ statusCode: 404, message: '房间不存在' })
  if (room.status !== 'waiting') {
    throw createError({ statusCode: 400, message: '房间已开始或已结束' })
  }
  await prisma.roomMember.upsert({
    where: { roomId_userId: { roomId: room.id, userId: user.id } },
    create: { roomId: room.id, userId: user.id },
    update: {},
  })
  return { ok: true }
})
