import { prisma } from '~~/server/utils/prisma'
import { requireUser } from '~~/server/utils/auth'

function questionsByIds<T extends { id: string }>(all: T[], ids: string[] | null): T[] {
  if (!ids?.length) return all
  const byId = new Map(all.map((q) => [q.id, q]))
  return ids.map((id) => byId.get(id)).filter(Boolean) as T[]
}

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code')
  if (!code) throw createError({ statusCode: 400, message: '缺少 code' })
  const currentUser = await requireUser(event)
  const room = await prisma.gameRoom.findUnique({
    where: { code },
    include: {
      questionBank: { include: { questions: { orderBy: { sortOrder: 'asc' } } } },
      creator: { select: { nickname: true, avatar: true } },
      members: { include: { user: { select: { nickname: true, avatar: true } } } },
      answers: { include: { user: { select: { id: true, nickname: true, avatar: true } }, question: { select: { id: true, title: true, titleEn: true, options: true, optionsEn: true } } } },
    },
  })
  if (!room) throw createError({ statusCode: 404, message: '房间不存在' })
  const member = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId: room.id, userId: currentUser.id } },
  })
  if (!member) throw createError({ statusCode: 403, message: '未加入该房间' })

  const ids = room.questionIds as string[] | null
  const questions = questionsByIds(room.questionBank.questions, ids)
  const questionMap = new Map(questions.map((q) => [q.id, q]))

  const answeredUserCount = await prisma.answer.groupBy({
    by: ['userId'],
    where: { roomId: room.id },
  }).then((r) => r.length)

  const isCreator = room.creatorId === currentUser.id

  const myAnswers = room.answers
    .filter((a) => a.userId === currentUser.id)
    .map((a) => {
      const q = questionMap.get(a.questionId)
      return {
        questionId: a.questionId,
        questionTitle: q?.title ?? '',
        questionTitleEn: q?.titleEn ?? null,
        content: a.content,
      }
    })
    .sort((x, y) => {
      const ix = questions.findIndex((q) => q.id === x.questionId)
      const iy = questions.findIndex((q) => q.id === y.questionId)
      return ix - iy
    })

  // 创作者答案（题目 id -> 选项内容），用于计算默契分
  const creatorAnswerByQ = new Map<string, string>()
  for (const a of room.answers) {
    if (a.userId === room.creatorId) creatorAnswerByQ.set(a.questionId, a.content.trim())
  }

  const myMatchCount = myAnswers.filter((myA) => (creatorAnswerByQ.get(myA.questionId) ?? '') === myA.content.trim()).length
  const meMember = room.members.find((m) => m.userId === currentUser.id)
  const meInfo = meMember?.user ? { nickname: meMember.user.nickname, avatar: meMember.user.avatar } : null
  const creatorInfo = room.creator ? { nickname: room.creator.nickname, avatar: room.creator.avatar } : null

  type AnswerRow = { questionId: string; questionTitle: string; questionTitleEn: string | null; content: string; options: string[]; optionsEn: string[] | null; matched: boolean }
  const allUserAnswers: { userId: string; nickname: string | null; avatar: string | null; matchCount: number; totalQuestions: number; answers: AnswerRow[] }[] = []
  const byUser = new Map<string, { nickname: string | null; avatar: string | null; answers: AnswerRow[] }>()
  for (const a of room.answers) {
    if (a.userId === room.creatorId) continue
    const q = questionMap.get(a.questionId)
    const creatorContent = creatorAnswerByQ.get(a.questionId) ?? ''
    const matched = a.content.trim() === creatorContent
    const opts = (q?.options as string[] | null) ?? []
    const optsEn = (q?.optionsEn as string[] | null) ?? null
    if (!byUser.has(a.userId)) {
      byUser.set(a.userId, { nickname: a.user.nickname, avatar: a.user.avatar ?? null, answers: [] })
    }
    byUser.get(a.userId)!.answers.push({
      questionId: a.questionId,
      questionTitle: q?.title ?? '',
      questionTitleEn: q?.titleEn ?? null,
      content: a.content,
      options: opts,
      optionsEn: optsEn,
      matched,
    })
  }
  for (const [userId, data] of byUser) {
    data.answers.sort((x, y) => {
      const ix = questions.findIndex((q) => q.id === x.questionId)
      const iy = questions.findIndex((q) => q.id === y.questionId)
      return ix - iy
    })
    const matchCount = data.answers.filter((r) => r.matched).length
    const isSelf = userId === currentUser.id
    allUserAnswers.push({
      userId,
      nickname: data.nickname,
      avatar: data.avatar,
      matchCount,
      totalQuestions: data.answers.length,
      answers: isCreator || isSelf ? data.answers : [],
    })
  }
  allUserAnswers.sort((a, b) => b.matchCount - a.matchCount)

  return {
    status: room.status,
    answeredUserCount,
    isCreator,
    currentUserId: currentUser.id,
    myMatchCount,
    myTotalQuestions: myAnswers.length,
    meInfo,
    creatorInfo,
    questions: questions.map((q) => ({ id: q.id, title: q.title, titleEn: q.titleEn })),
    myAnswers,
    allUserAnswers,
  }
})
