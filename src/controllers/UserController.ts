import { Request, Response } from 'express'
import { ApiError } from '../middlewares/errorHandler'
import { UserService } from '../services/UserService'

const userService = new UserService()

export class UserController {
    async getProfile(req: Request, res: Response) {
        const id = req.user?.id

        if (!id) {
            throw new ApiError(401, 'Token não informado.')
        }

        const user = await userService.getProfile(id)

        return res.status(200).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        })
    }
}
