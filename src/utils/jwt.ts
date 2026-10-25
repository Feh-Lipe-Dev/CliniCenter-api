import jwt from 'jsonwebtoken'
import { UserRole } from '../entities/User'

export interface TokenPayload {
    id: string
    role: UserRole
}

const SECRET = process.env.JWT_SECRET
const EXPIRES_IN = (process.env.JWT_EXPIRES_IN || '1d') as jwt.SignOptions['expiresIn']

export function generateToken(payload: TokenPayload): string {
    if (!SECRET) {
        throw new Error('JWT_SECRET is not configured.')
    }

    return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN })
}

export function verifyToken(token: string): TokenPayload {
    if (!SECRET) {
        throw new Error('JWT_SECRET is not configured.')
    }

    return jwt.verify(token, SECRET) as TokenPayload
}
