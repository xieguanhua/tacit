import { prisma } from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const bankId = query.bankId as string | undefined
  const limit = Math.min(Number(query.limit) || 5, 20)
  const where = bankId ? { bankId } : { bank: { type: 'truth' } }
  const questions = await prisma.question.findMany({
    where,
    include: { bank: { select: { id: true, name: true } } },
    take: limit * 2,
    orderBy: { sortOrder: 'asc' },
  })
  const shuffled = [...questions].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, limit)
})
