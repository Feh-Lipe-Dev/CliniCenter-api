import { User } from '../entities/User'
import { ApiError } from '../middlewares/errorHandler'
import { userRepository } from '../repositories/UserRepository'

export class UserService {
    async getProfile(id: string): Promise<User> {
        const user = await userRepository.findOneBy({ id })

        if (!user) {
            throw new ApiError(404, 'Usuário não encontrado.')
        }

        return user
    }
}
