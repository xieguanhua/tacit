import { PrismaClient } from '@prisma/client'
import { tacitQuestionsRoom } from './tacit-questions-room'
import { tacitQuestionsRoom500 } from './tacit-questions-room-500'
import { tacitQuestionsLink } from './tacit-questions-link'

const prisma = new PrismaClient()

/** 默契大考验题库：原有 50 条 + 扩展 500 条 = 550 条 */
const allTacitRoomQuestions = [...tacitQuestionsRoom, ...tacitQuestionsRoom500]

const truthQuestions = [
  '做过最后悔的一件事是？',
  '最不敢让家人知道的事？',
  '曾经撒过最大的谎？',
  '最想对前任说的一句话？',
  '做过最疯狂的事？',
  '心里一直没放下的那个人是谁？',
  '最想实现的愿望？',
  '做过最丢脸的事？',
]

async function main() {
  // 房间一起：默契大考验 (tacit_room)，迁移后 type 已为 tacit_room
  let tacitRoomBank = await prisma.questionBank.findFirst({
    where: { type: 'tacit_room' },
    include: { questions: true },
  })
  if (!tacitRoomBank) {
    tacitRoomBank = await prisma.questionBank.create({
      data: {
        name: '默契大考验',
        type: 'tacit_room',
        questions: {
          create: allTacitRoomQuestions.map((q, i) => ({
            title: q.title,
            titleEn: q.titleEn,
            options: q.options,
            optionsEn: q.optionsEn,
            sortOrder: i,
          })),
        },
      },
      include: { questions: true },
    })
  } else if (tacitRoomBank.questions.length < allTacitRoomQuestions.length) {
    const startOrder = tacitRoomBank.questions.length
    const toAdd = allTacitRoomQuestions.slice(tacitRoomBank.questions.length)
    await prisma.question.createMany({
      data: toAdd.map((q, i) => ({
        bankId: tacitRoomBank!.id,
        title: q.title,
        titleEn: q.titleEn,
        options: q.options,
        optionsEn: q.optionsEn,
        sortOrder: startOrder + i,
      })),
    })
    tacitRoomBank = await prisma.questionBank.findFirstOrThrow({
      where: { id: tacitRoomBank.id },
      include: { questions: true },
    })
  }
  console.log('Tacit room bank:', tacitRoomBank.name, tacitRoomBank.questions.length, 'questions')

  // 链接分享：默契挑战-链接 (tacit_link)，题目与房间不同
  let tacitLinkBank = await prisma.questionBank.findFirst({
    where: { type: 'tacit_link' },
    include: { questions: true },
  })
  if (!tacitLinkBank) {
    tacitLinkBank = await prisma.questionBank.create({
      data: {
        name: '默契挑战-链接',
        type: 'tacit_link',
        questions: {
          create: tacitQuestionsLink.map((q, i) => ({
            title: q.title,
            titleEn: q.titleEn,
            options: q.options,
            optionsEn: q.optionsEn,
            sortOrder: i,
          })),
        },
      },
      include: { questions: true },
    })
  } else if (tacitLinkBank.questions.length < tacitQuestionsLink.length) {
    const startOrder = tacitLinkBank.questions.length
    const toAdd = tacitQuestionsLink.slice(tacitLinkBank.questions.length)
    await prisma.question.createMany({
      data: toAdd.map((q, i) => ({
        bankId: tacitLinkBank!.id,
        title: q.title,
        titleEn: q.titleEn,
        options: q.options,
        optionsEn: q.optionsEn,
        sortOrder: startOrder + i,
      })),
    })
    tacitLinkBank = await prisma.questionBank.findFirstOrThrow({
      where: { id: tacitLinkBank.id },
      include: { questions: true },
    })
  }
  console.log('Tacit link bank:', tacitLinkBank.name, tacitLinkBank.questions.length, 'questions')

  let truthBank = await prisma.questionBank.findFirst({
    where: { name: '坦白局', type: 'truth' },
    include: { questions: true },
  })
  if (!truthBank) {
    truthBank = await prisma.questionBank.create({
      data: {
        name: '坦白局',
        type: 'truth',
        questions: {
          create: truthQuestions.map((title, i) => ({
            title,
            sortOrder: i,
          })),
        },
      },
      include: { questions: true },
    })
  } else if (truthBank.questions.length < truthQuestions.length) {
    const startOrder = truthBank.questions.length
    const toAdd = truthQuestions.slice(truthBank.questions.length)
    await prisma.question.createMany({
      data: toAdd.map((title, i) => ({
        bankId: truthBank!.id,
        title,
        sortOrder: startOrder + i,
      })),
    })
    truthBank = await prisma.questionBank.findFirstOrThrow({
      where: { id: truthBank.id },
      include: { questions: true },
    })
  }
  console.log('Truth bank:', truthBank.name, truthBank.questions.length, 'questions')
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e)
    prisma.$disconnect()
    process.exit(1)
  })
