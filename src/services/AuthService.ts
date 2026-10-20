import { LoginDTO } from '../dtos/LoginDTO'
import { RegisterUserDTO } from '../dtos/RegisterUserDTO'
import { User, UserRole } from '../entities/User'
import { ApiError } from '../middlewares/errorHandler'
import { userRepository } from '../repositories/UserRepository'
import { comparePassword, hashPassword } from '../utils/bcrypt'
import { generateToken } from '../utils/jwt'
import { validateDto } from '../utils/validateDto'

type RegisterUserPayload = Record<string, unknown>

export interface LoginResponse {
    token: string
    id: string
    role: UserRole
}

export class AuthService {
    async registerUser(payload: RegisterUserPayload): Promise<User> {
        const dto = await validateDto(RegisterUserDTO, payload)

        const existingEmail = await userRepository.findOneBy({ email: dto.email })

        if (existingEmail) {
            throw new ApiError(409, 'Email already registered.')
        }

        const passwordHash = await hashPassword(dto.password)

        const user = userRepository.create({
            name: dto.name,
            email: dto.email,
            password: passwordHash,
            role: dto.role ?? UserRole.ATENDENTE,
        })

        return userRepository.save(user)
    }

    async login(payload: RegisterUserPayload): Promise<LoginResponse> {
        const dto = await validateDto(LoginDTO, payload)

        const user = await userRepository.findOneBy({ email: dto.email })

        if (!user) {
            throw new ApiError(401, 'Invalid credentials.')
        }

        const validPassword = await comparePassword(dto.password, user.password)

        if (!validPassword) {
            throw new ApiError(401, 'Invalid credentials.')
        }

        return {
            token: generateToken({ id: user.id, role: user.role }),
            id: user.id,
            role: user.role,
        }
    }
}
