import { prisma } from '~~/server/utils/prisma'
import { requireUser } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{
    questionId: string
    content: string
    roomId?: string
    isPublic?: boolean
  }>(event)
  if (!body?.questionId || body?.content == null) {
    throw createError({ statusCode: 400, message: '缺少 questionId 或 content' })
  }
  const question = await prisma.question.findUnique({
    where: { id: body.questionId },
    include: { bank: true },
  })
  if (!question) throw createError({ statusCode: 404, message: '题目不存在' })
  let roomId: string | null = null
  if (body.roomId) {
    const room = await prisma.gameRoom.findUnique({
      where: { id: body.roomId },
      include: { members: true },
    })
    if (room && room.members.some((m) => m.userId === user.id)) {
      roomId = room.id
    }
  }
  const answer = await prisma.truthAnswer.create({
    data: {
      userId: user.id,
      questionId: body.questionId,
      content: String(body.content).slice(0, 2000),
      isPublic: !!body.isPublic,
      roomId,
    },
  })
  return { id: answer.id, isPublic: answer.isPublic }
})
