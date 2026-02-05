import { prisma } from '~~/server/utils/prisma'
import { getOptionalUser } from '~~/server/utils/auth'

function questionsByIds<T extends { id: string }>(all: T[], ids: string[] | null): T[] {
  if (!ids?.length) return all
  const byId = new Map(all.map((q) => [q.id, q]))
  return ids.map((id) => byId.get(id)).filter(Boolean) as T[]
}

export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code')
  if (!code) throw createError({ statusCode: 400, message: '缺少 code' })
  const room = await prisma.gameRoom.findUnique({
    where: { code },
    include: {
      questionBank: { include: { questions: true } },
      answers: { include: { user: { select: { id: true, nickname: true, avatar: true } }, question: true } },
    },
  })
  if (!room) throw createError({ statusCode: 404, message: '房间不存在' })
  if (room.status !== 'finished') {
    throw createError({ statusCode: 400, message: '游戏未结束，无法查看结果' })
  }
  const userIds = [...new Set(room.answers.map((a) => a.userId))]
  const user = await getOptionalUser(event)
  const isCreator = user?.id === room.creatorId
  if (userIds.length < 2) {
    const u = room.answers.map((a) => ({ id: a.user.id, nickname: a.user.nickname, avatar: a.user.avatar }))
    const myU = user ? u.find((x) => x.id === user.id) : null
    const otherU = user && u.length ? u.find((x) => x.id !== user.id) : null
    return {
      roomId: room.id,
      code: room.code,
      mode: room.mode,
      isCreator: !!isCreator,
      users: u,
      myUser: myU ? { nickname: myU.nickname, avatar: myU.avatar } : null,
      otherUser: otherU ? { nickname: otherU.nickname, avatar: otherU.avatar } : null,
      matches: [],
      matchRate: 0,
    }
  }
  const ids = room.questionIds as string[] | null
  const questions = questionsByIds(room.questionBank.questions, ids)
  const [u1, u2] = userIds
  const byUser = (uid: string) =>
    room.answers.filter((a) => a.userId === uid).reduce((acc, a) => ({ ...acc, [a.questionId]: a.content }), {} as Record<string, string>)
  const a1 = byUser(u1)
  const a2 = byUser(u2)
  const matches: { questionId: string; title: string; titleEn?: string | null; content1: string; content2: string; match: boolean }[] = []
  for (const q of questions) {
    const c1 = a1[q.id] ?? ''
    const c2 = a2[q.id] ?? ''
    const match = c1.trim() === c2.trim()
    matches.push({
      questionId: q.id,
      title: q.title,
      titleEn: q.titleEn ?? null,
      content1: c1,
      content2: c2,
      match,
    })
  }
  const matchCount = matches.filter((m) => m.match).length
  const matchRate = matches.length ? Math.round((matchCount / matches.length) * 100) : 0
  const usersList = room.answers
    .filter((a) => userIds.includes(a.userId))
    .reduce((acc, a) => {
      if (!acc.find((x) => x.id === a.user.id)) acc.push({ id: a.user.id, nickname: a.user.nickname, avatar: a.user.avatar })
      return acc
    }, [] as { id: string; nickname: string | null; avatar: string | null }[])
  const myUser = user ? usersList.find((u) => u.id === user.id) ?? null : null
  const otherUser = user && usersList.length === 2 ? usersList.find((u) => u.id !== user.id) ?? null : null
  return {
    roomId: room.id,
    code: room.code,
    mode: room.mode,
    isCreator: !!isCreator,
    users: usersList,
    myUser: myUser ? { nickname: myUser.nickname, avatar: myUser.avatar } : null,
    otherUser: otherUser ? { nickname: otherUser.nickname, avatar: otherUser.avatar } : null,
    matches,
    matchRate,
    canView: !!user && userIds.includes(user.id),
  }
})
