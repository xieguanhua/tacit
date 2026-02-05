import { prisma } from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const type = (query.type as string) || undefined
  const list = await prisma.questionBank.findMany({
    where: type ? { type } : undefined,
    orderBy: { createdAt: 'asc' },
    include: { _count: { select: { questions: true } } },
  })
  return list.map((b) => ({
    id: b.id,
    name: b.name,
    type: b.type,
    questionCount: b._count.questions,
  }))
})
