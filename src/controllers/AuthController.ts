import { Request, Response } from 'express'
import { AuthService } from '../services/AuthService'

const authService = new AuthService()

export class AuthController {
    async register(req: Request, res: Response) {
        const user = await authService.registerUser(req.body)

        return res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        })
    }

    async login(req: Request, res: Response) {
        const result = await authService.login(req.body)

        return res.status(200).json(result)
    }
}
