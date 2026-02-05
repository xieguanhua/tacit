import { prisma } from '~~/server/utils/prisma'
import { requireUser } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const query = getQuery(event)
  const roomId = query.roomId as string | undefined
  const isGlobal = query.isGlobal === 'true'
  const limit = Math.min(Number(query.limit) || 30, 50)
  const cursor = query.cursor as string | undefined
  if (isGlobal) {
    const list = await prisma.whisper.findMany({
      where: { isGlobal: true },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      include: {
        sender: { select: { id: true, nickname: true, avatar: true } },
      },
    })
    const nextCursor = list.length > limit ? list[limit - 1]?.id : null
    return {
      list: list.slice(0, limit).map((w) => ({
        id: w.id,
        content: w.content,
        isGlobal: w.isGlobal,
        createdAt: w.createdAt,
        sender: w.sender,
      })),
      nextCursor,
    }
  }
  const where: { OR: { senderId: string }[] | { receiverId: string }[]; isGlobal: boolean; roomId?: string | null } = {
    OR: [{ senderId: user.id }, { receiverId: user.id }],
    isGlobal: false,
  }
  if (roomId !== undefined) where.roomId = roomId || null
  const list = await prisma.whisper.findMany({
    where,
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: { createdAt: 'desc' },
    include: {
      sender: { select: { id: true, nickname: true, avatar: true } },
      receiver: { select: { id: true, nickname: true } },
    },
  })
  const nextCursor = list.length > limit ? list[limit - 1]?.id : null
  return {
    list: list.slice(0, limit).map((w) => ({
      id: w.id,
      content: w.content,
      roomId: w.roomId,
      receiverId: w.receiverId,
      createdAt: w.createdAt,
      sender: w.sender,
      receiver: w.receiver,
      isMine: w.senderId === user.id,
    })),
    nextCursor,
  }
})
