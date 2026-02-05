import { prisma } from '~~/server/utils/prisma'
import { requireUser } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const code = getRouterParam(event, 'code')
  if (!code) throw createError({ statusCode: 400, message: '缺少 code' })
  const room = await prisma.gameRoom.findUnique({
    where: { code },
    include: { members: true },
  })
  if (!room) throw createError({ statusCode: 404, message: '房间不存在' })
  if (room.creatorId !== user.id) {
    throw createError({ statusCode: 403, message: '仅房主可以开始' })
  }
  if (room.status !== 'waiting') {
    throw createError({ statusCode: 400, message: '房间已开始' })
  }
  await prisma.gameRoom.update({
    where: { id: room.id },
    data: { status: 'playing' },
  })
  return { ok: true }
})
