import { LoginDTO } from '../dtos/LoginDTO'
import { RegisterUserDTO } from '../dtos/RegisterUserDTO'
import { User, UserRole } from '../entities/User'
import { ApiError } from '../middlewares/errorHandler'
import { userRepository } from '../repositories/UserRepository'
import { comparePassword, hashPassword } from '../utils/bcrypt'
import { generateToken } from '../utils/jwt'
import { validateDto } from '../utils/validateDto'
import { logger } from '../config/logger'

type RegisterUserPayload = Record<string, unknown>

export interface LoginResponse {
    token: string
    id: string
    role: UserRole
}

export class AuthService {
    async registerUser(payload: RegisterUserPayload): Promise<User> {
        try {
            const dto = await validateDto(RegisterUserDTO, payload)

            if (Object.prototype.hasOwnProperty.call(payload, 'role')) {
                throw new ApiError(
                    400,
                    'O perfil do usuário é definido automaticamente como ATENDENTE.'
                )
            }

            const existingEmail = await userRepository.findOneBy({
                email: dto.email,
            })

            if (existingEmail) {
                throw new ApiError(409, 'Email já cadastrado.')
            }

            const passwordHash = await hashPassword(dto.password)
            const user = userRepository.create({
                name: dto.name,
                email: dto.email,
                password: passwordHash,
                role: UserRole.ATENDENTE,
            })

            const savedUser = await userRepository.save(user)
            logger.info('User registration succeeded', {
                event: 'auth.register',
                outcome: 'success',
            })
            return savedUser
        } catch (error) {
            if (error instanceof ApiError && error.statusCode < 500) {
                logger.warn('User registration failed', {
                    event: 'auth.register',
                    outcome: 'failure',
                    statusCode: error.statusCode,
                })
            } else {
                logger.error('User registration failed due to a system error', {
                    event: 'auth.register',
                    errorType:
                        error instanceof Error
                            ? error.constructor.name
                            : 'UnknownError',
                })
            }

            throw error
        }
    }

    async login(payload: RegisterUserPayload): Promise<LoginResponse> {
        try {
            const dto = await validateDto(LoginDTO, payload)
            const user = await userRepository.findOneBy({ email: dto.email })

            if (!user) {
                throw new ApiError(401, 'Credenciais inválidas.')
            }

            const validPassword = await comparePassword(
                dto.password,
                user.password
            )

            if (!validPassword) {
                throw new ApiError(401, 'Credenciais inválidas.')
            }

            const result = {
                token: generateToken({ id: user.id, role: user.role }),
                id: user.id,
                role: user.role,
            }
            logger.info('User login succeeded', {
                event: 'auth.login',
                outcome: 'success',
            })
            return result
        } catch (error) {
            if (error instanceof ApiError && error.statusCode < 500) {
                logger.warn('User login failed', {
                    event: 'auth.login',
                    outcome: 'failure',
                    statusCode: error.statusCode,
                })
            } else {
                logger.error('User login failed due to a system error', {
                    event: 'auth.login',
                    errorType:
                        error instanceof Error
                            ? error.constructor.name
                            : 'UnknownError',
                })
            }

            throw error
        }
    }
}
