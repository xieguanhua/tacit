import { prisma } from '~~/server/utils/prisma'
import { getOptionalUser } from '~~/server/utils/auth'

function questionsByIds<T extends { id: string }>(all: T[], ids: string[] | null): T[] {
  if (!ids?.length) return all
  const byId = new Map(all.map((q) => [q.id, q]))
  return ids.map((id) => byId.get(id)).filter(Boolean) as T[]
}

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code')
  if (!code) throw createError({ statusCode: 400, message: '缺少 code' })
  const room = await prisma.gameRoom.findUnique({
    where: { code },
    include: {
      questionBank: { include: { questions: { orderBy: { sortOrder: 'asc' } } } },
      members: { include: { user: { select: { id: true, nickname: true, avatar: true } } } },
    },
  })
  if (!room) throw createError({ statusCode: 404, message: '房间不存在' })
  const user = await getOptionalUser(event)
  const isMember = user ? room.members.some((m) => m.userId === user.id) : false
  const answeredUserCount = await prisma.answer.groupBy({
    by: ['userId'],
    where: { roomId: room.id },
  }).then((r) => r.length)
  const ids = room.questionIds as string[] | null
  const questions = questionsByIds(room.questionBank.questions, ids)
  return {
    id: room.id,
    code: room.code,
    mode: room.mode,
    status: room.status,
    answeredUserCount,
    questionBank: { ...room.questionBank, questions },
    members: room.members.map((m) => ({
      userId: m.user.id,
      nickname: m.user.nickname,
      avatar: m.user.avatar,
      joinedAt: m.joinedAt,
    })),
    isMember,
  }
})
