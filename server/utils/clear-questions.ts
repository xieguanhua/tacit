import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const deletedAnswers = await prisma.answer.deleteMany({})
  const deletedTruthAnswers = await prisma.truthAnswer.deleteMany({})
  const deletedQuestions = await prisma.question.deleteMany({})
  console.log(
    '已删除:',
    deletedAnswers.count,
    '条 Answer,',
    deletedTruthAnswers.count,
    '条 TruthAnswer,',
    deletedQuestions.count,
    '条 Question（题库保留，因房间可能引用）'
  )
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e)
    prisma.$disconnect()
    process.exit(1)
  })
