import { prisma } from '~~/server/utils/prisma'
import { requireUser } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: '缺少题库 id' })
  const bank = await prisma.questionBank.findUnique({ where: { id } })
  if (!bank) throw createError({ statusCode: 404, message: '题库不存在' })
  const body = await readBody<{
    questions: { title: string; options?: string[] | null; sortOrder?: number }[]
  }>(event)
  const questions = Array.isArray(body?.questions) ? body.questions : []
  if (questions.length === 0) {
    throw createError({ statusCode: 400, message: 'questions 不能为空' })
  }
  const maxOrder = await prisma.question.findMany({
    where: { bankId: id },
    orderBy: { sortOrder: 'desc' },
    take: 1,
    select: { sortOrder: true },
  })
  const startOrder = (maxOrder[0]?.sortOrder ?? -1) + 1
  await prisma.question.createMany({
    data: questions.map((q, i) => ({
      bankId: id,
      title: (q.title ?? '').trim(),
      options: q.options ?? null,
      sortOrder: q.sortOrder ?? startOrder + i,
    })),
  })
  const count = await prisma.question.count({ where: { bankId: id } })
  return { added: questions.length, total: count }
})
