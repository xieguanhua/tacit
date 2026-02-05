import * as jose from 'jose'
import type { H3Event } from 'h3'
import { prisma } from './prisma'

const COOKIE_NAME = 'tacit_token'

export interface JwtPayload {
  sub: string
  isAnonymous?: boolean
  iat: number
  exp: number
}

export function getJwtSecret(): Uint8Array {
  const config = useRuntimeConfig()
  const secret = config.jwtSecret as string
  return new TextEncoder().encode(secret)
}

export async function signToken(userId: string, isAnonymous = false): Promise<string> {
  const secret = getJwtSecret()
  return await new jose.SignJWT({ sub: userId, isAnonymous })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret)
}

export async function verifyToken(token: string): Promise<JwtPayload | null> {
  try {
    const secret = getJwtSecret()
    const { payload } = await jose.jwtVerify(token, secret)
    return payload as unknown as JwtPayload
  } catch {
    return null
  }
}

export function getTokenFromEvent(event: H3Event): string | null {
  const cookie = getCookie(event, COOKIE_NAME)
  if (cookie) return cookie
  const auth = getHeader(event, 'authorization')
  if (auth?.startsWith('Bearer ')) return auth.slice(7)
  return null
}

export async function requireUser(event: H3Event) {
  const token = getTokenFromEvent(event)
  if (!token) {
    throw createError({ statusCode: 401, message: '未登录' })
  }
  const payload = await verifyToken(token)
  if (!payload?.sub) {
    throw createError({ statusCode: 401, message: '登录已过期' })
  }
  const user = await prisma.user.findUnique({ where: { id: payload.sub } })
  if (!user) {
    throw createError({ statusCode: 401, message: '用户不存在' })
  }
  return user
}

export async function getOptionalUser(event: H3Event) {
  const token = getTokenFromEvent(event)
  if (!token) return null
  const payload = await verifyToken(token)
  if (!payload?.sub) return null
  const user = await prisma.user.findUnique({ where: { id: payload.sub } })
  return user
}

export function setAuthCookie(event: H3Event, token: string) {
  setCookie(event, COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })
}

export function clearAuthCookie(event: H3Event) {
  deleteCookie(event, COOKIE_NAME, { path: '/' })
}
