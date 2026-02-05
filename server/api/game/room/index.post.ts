import { prisma } from '~~/server/utils/prisma'
import { requireUser } from '~~/server/utils/auth'
import { randomBytes } from 'crypto'

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{ questionBankId: string; mode?: string; questionCount?: number }>(event)
  if (!body?.questionBankId) {
    throw createError({ statusCode: 400, message: '缺少 questionBankId' })
  }
  const bank = await prisma.questionBank.findUnique({
    where: { id: body.questionBankId },
    include: { questions: { orderBy: { sortOrder: 'asc' } } },
  })
  if (!bank) throw createError({ statusCode: 404, message: '题库不存在' })
  const code = randomBytes(4).toString('hex')
  const mode = body.mode || 'tacit'

  let questionIds: string[] | null = null
  const count = body.questionCount
  if (count != null && count > 0 && bank.questions.length > 0) {
    const n = Math.min(count, bank.questions.length)
    questionIds = shuffle(bank.questions.map((q) => q.id)).slice(0, n)
  }

  const room = await prisma.gameRoom.create({
    data: {
      code,
      creatorId: user.id,
      questionBankId: bank.id,
      ...(questionIds && questionIds.length > 0 ? { questionIds: JSON.parse(JSON.stringify(questionIds)) } : {}),
      mode,
      status: 'waiting',
    },
    include: {
      questionBank: { include: { questions: true } },
    },
  })
  await prisma.roomMember.create({
    data: { roomId: room.id, userId: user.id },
  })

  const allQ = room.questionBank.questions as { id: string }[]
  const questions = questionIds
    ? questionIds.map((id) => allQ.find((q) => q.id === id)).filter(Boolean)
    : room.questionBank.questions
  return {
    id: room.id,
    code: room.code,
    mode: room.mode,
    status: room.status,
    questionBank: { ...room.questionBank, questions },
  }
})
