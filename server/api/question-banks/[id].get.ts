import { prisma } from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: '缺少题库 id' })
  const bank = await prisma.questionBank.findUnique({
    where: { id },
    include: {
      questions: { orderBy: { sortOrder: 'asc' } },
    },
  })
  if (!bank) throw createError({ statusCode: 404, message: '题库不存在' })
  return bank
})
