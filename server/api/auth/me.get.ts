import { getOptionalUser } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await getOptionalUser(event)
  if (!user) return null
  return {
    id: user.id,
    nickname: user.nickname,
    avatar: user.avatar,
    isAnonymous: user.isAnonymous,
  }
})
