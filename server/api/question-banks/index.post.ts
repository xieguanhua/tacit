import { prisma } from '~~/server/utils/prisma'
import { requireUser } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const body = await readBody<{
    name: string
    type: string
    questions: { title: string; options?: string[] | null; sortOrder?: number }[]
  }>(event)
  if (!body?.name?.trim() || !body?.type?.trim()) {
    throw createError({ statusCode: 400, message: '缺少 name 或 type' })
  }
  const type = body.type.trim()
  const questions = Array.isArray(body.questions) ? body.questions : []
  const bank = await prisma.questionBank.create({
    data: {
      name: body.name.trim(),
      type,
      questions: {
        create: questions.map((q, i) => ({
          title: (q.title ?? '').trim(),
          options: q.options ?? null,
          sortOrder: q.sortOrder ?? i,
        })),
      },
    },
    include: { questions: true },
  })
  return {
    id: bank.id,
    name: bank.name,
    type: bank.type,
    questionCount: bank.questions.length,
  }
})
