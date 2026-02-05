import { prisma } from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const roomId = query.roomId as string | undefined
  const limit = Math.min(Number(query.limit) || 20, 50)
  const cursor = query.cursor as string | undefined
  const where: { isPublic: boolean; roomId?: string | null } = { isPublic: true }
  if (roomId) where.roomId = roomId
  const answers = await prisma.truthAnswer.findMany({
    where,
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, nickname: true, avatar: true } },
      question: { select: { id: true, title: true } },
    },
  })
  const nextCursor = answers.length > limit ? answers[limit - 1]?.id : null
  const list = answers.slice(0, limit)
  return {
    list: list.map((a) => ({
      id: a.id,
      content: a.content,
      isPublic: a.isPublic,
      createdAt: a.createdAt,
      user: a.user,
      question: a.question,
    })),
    nextCursor,
  }
})
