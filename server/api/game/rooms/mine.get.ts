import { prisma } from '~~/server/utils/prisma'
import { requireUser } from '~~/server/utils/auth'

export type RoomItem = { code: string; status: string; createdAt: string; questionBankName: string }

export default defineEventHandler(async (event): Promise<{ created: RoomItem[]; played: RoomItem[] }> => {
  const user = await requireUser(event)

  const [createdRooms, answersWithRoom] = await Promise.all([
    prisma.gameRoom.findMany({
      where: { creatorId: user.id },
      orderBy: { createdAt: 'desc' },
      include: { questionBank: { select: { name: true } } },
    }),
    prisma.answer.findMany({
      where: { userId: user.id },
      distinct: ['roomId'],
      orderBy: { createdAt: 'desc' },
      select: { roomId: true },
    }),
  ])

  const playedRoomIds = answersWithRoom.map((a) => a.roomId)
  const playedRooms = playedRoomIds.length
    ? await prisma.gameRoom.findMany({
        where: { id: { in: playedRoomIds } },
        include: { questionBank: { select: { name: true } } },
      })
    : []
  const playedById = new Map(playedRooms.map((r) => [r.id, r]))
  const playedOrdered = playedRoomIds
    .map((id) => playedById.get(id))
    .filter((r): r is NonNullable<typeof r> => !!r && r.creatorId !== user.id) as typeof playedRooms

  const toItem = (r: { code: string; status: string; createdAt: Date; questionBank: { name: string } }): RoomItem => ({
    code: r.code,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    questionBankName: r.questionBank.name,
  })

  return {
    created: createdRooms.map(toItem),
    played: playedOrdered.map(toItem),
  }
})
