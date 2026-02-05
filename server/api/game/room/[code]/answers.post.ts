import { prisma } from '~~/server/utils/prisma'
import { requireUser } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const code = getRouterParam(event, 'code')
  if (!code) throw createError({ statusCode: 400, message: '缺少 code' })
  const room = await prisma.gameRoom.findUnique({
    where: { code },
    include: { questionBank: { include: { questions: true } } },
  })
  if (!room) throw createError({ statusCode: 404, message: '房间不存在' })
  const member = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId: room.id, userId: user.id } },
  })
  if (!member) throw createError({ statusCode: 403, message: '未加入该房间' })
  const body = await readBody<{ answers: { questionId: string; content: string }[] }>(event)
  if (!body?.answers?.length) {
    throw createError({ statusCode: 400, message: '请提交答案' })
  }
  const questionIds = new Set(room.questionBank.questions.map((q) => q.id))
  for (const a of body.answers) {
    if (!questionIds.has(a.questionId)) continue
    await prisma.answer.upsert({
      where: {
        roomId_userId_questionId: {
          roomId: room.id,
          userId: user.id,
          questionId: a.questionId,
        },
      },
      create: {
        roomId: room.id,
        userId: user.id,
        questionId: a.questionId,
        content: a.content,
      },
      update: { content: a.content },
    })
  }
  const answeredCount = await prisma.answer.count({
    where: { roomId: room.id, userId: user.id },
  })
  const totalQuestions = room.questionBank.questions.length
  if (answeredCount >= totalQuestions) {
    const memberCount = await prisma.roomMember.count({ where: { roomId: room.id } })
    const answerCount = await prisma.answer.count({
      where: { roomId: room.id },
      distinct: ['userId'],
    })
    const allDone = answerCount >= Math.min(memberCount, 2)
    if (allDone) {
      await prisma.gameRoom.update({
        where: { id: room.id },
        data: { status: 'finished' },
      })
    }
  }
  return { ok: true, answeredCount, totalQuestions }
})
