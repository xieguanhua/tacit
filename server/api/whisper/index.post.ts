import { prisma } from '~~/server/utils/prisma'
import { requireUser } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{
    content: string
    receiverId?: string
    roomId?: string
    isGlobal?: boolean
  }>(event)
  const content = body?.content?.trim()
  if (!content || content.length > 2000) {
    throw createError({ statusCode: 400, message: '内容不能为空且不超过2000字' })
  }
  const isGlobal = !!body?.isGlobal
  const receiverId = body?.receiverId || null
  const roomId = body?.roomId || null
  if (isGlobal && (receiverId || roomId)) {
    throw createError({ statusCode: 400, message: '树洞消息不能指定接收人或房间' })
  }
  if (roomId) {
    const member = await prisma.roomMember.findUnique({
      where: { roomId_userId: { roomId, userId: user.id } },
    })
    if (!member) throw createError({ statusCode: 403, message: '未加入该房间' })
  }
  const whisper = await prisma.whisper.create({
    data: {
      senderId: user.id,
      receiverId: receiverId || undefined,
      roomId: roomId || undefined,
      content,
      isGlobal,
    },
    include: {
      sender: { select: { id: true, nickname: true, avatar: true } },
      receiver: { select: { id: true, nickname: true } },
    },
  })
  return {
    id: whisper.id,
    content: whisper.content,
    isGlobal: whisper.isGlobal,
    createdAt: whisper.createdAt,
    sender: whisper.sender,
    receiver: whisper.receiver,
  }
})
