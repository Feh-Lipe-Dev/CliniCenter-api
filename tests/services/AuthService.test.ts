import { AuthService } from '../../src/services/AuthService'
import { User, UserRole } from '../../src/entities/User'
import { userRepository } from '../../src/repositories/UserRepository'
import { comparePassword, hashPassword } from '../../src/utils/bcrypt'
import { generateToken } from '../../src/utils/jwt'

jest.mock('../../src/repositories/UserRepository', () => ({
    userRepository: {
        findOneBy: jest.fn(),
        create: jest.fn((data) => data),
        save: jest.fn(),
    },
}))

jest.mock('../../src/utils/bcrypt', () => ({
    comparePassword: jest.fn(),
    hashPassword: jest.fn(),
}))

jest.mock('../../src/utils/jwt', () => ({
    generateToken: jest.fn(),
}))

jest.mock('../../src/config/logger', () => ({
    logger: {
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
    },
}))

const service = new AuthService()
const repository = jest.mocked(userRepository)
const comparePasswordMock = jest.mocked(comparePassword)
const hashPasswordMock = jest.mocked(hashPassword)
const generateTokenMock = jest.mocked(generateToken)

function createUser(overrides: Partial<User> = {}): User {
    return Object.assign(new User(), {
        id: '7c7f1cf2-1518-4af0-8999-17da8ecf1f20',
        name: 'Ana Atendente',
        email: 'ana@example.com',
        password: 'hashed-password',
        role: UserRole.ATENDENTE,
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        ...overrides,
    })
}

describe('AuthService', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('autentica um usuário com credenciais válidas', async () => {
        const user = createUser()
        repository.findOneBy.mockResolvedValue(user)
        comparePasswordMock.mockResolvedValue(true)
        generateTokenMock.mockReturnValue('signed-token')

        await expect(
            service.login({
                email: user.email,
                password: 'correct-password',
            })
        ).resolves.toEqual({
            token: 'signed-token',
            id: user.id,
            role: UserRole.ATENDENTE,
        })

        expect(comparePasswordMock).toHaveBeenCalledWith(
            'correct-password',
            user.password
        )
        expect(generateTokenMock).toHaveBeenCalledWith({
            id: user.id,
            role: user.role,
        })
    })

    it('rejeita login quando o usuário não existe', async () => {
        repository.findOneBy.mockResolvedValue(null)

        await expect(
            service.login({ email: 'missing@example.com', password: 'secret1' })
        ).rejects.toMatchObject({ statusCode: 401 })

        expect(comparePasswordMock).not.toHaveBeenCalled()
    })

    it('rejeita login quando a senha não confere', async () => {
        repository.findOneBy.mockResolvedValue(createUser())
        comparePasswordMock.mockResolvedValue(false)

        await expect(
            service.login({ email: 'ana@example.com', password: 'wrong-password' })
        ).rejects.toMatchObject({ statusCode: 401 })

        expect(generateTokenMock).not.toHaveBeenCalled()
    })

    it('rejeita credenciais de login com formato inválido', async () => {
        await expect(
            service.login({ email: 'not-an-email', password: 'secret1' })
        ).rejects.toMatchObject({ statusCode: 400 })

        expect(repository.findOneBy).not.toHaveBeenCalled()
    })

    it('registra usuário novo com perfil de atendente por padrão', async () => {
        const savedUser = createUser()
        repository.findOneBy.mockResolvedValue(null)
        hashPasswordMock.mockResolvedValue('new-password-hash')
        repository.create.mockReturnValue(savedUser)
        repository.save.mockResolvedValue(savedUser)

        await expect(
            service.registerUser({
                name: savedUser.name,
                email: savedUser.email,
                password: 'secret1',
            })
        ).resolves.toBe(savedUser)

        expect(hashPasswordMock).toHaveBeenCalledWith('secret1')
        expect(repository.create).toHaveBeenCalledWith({
            name: savedUser.name,
            email: savedUser.email,
            password: 'new-password-hash',
            role: UserRole.ATENDENTE,
        })
    })

    it('rejeita cadastro público que tenta escolher o perfil ADMIN', async () => {
        await expect(
            service.registerUser({
                name: 'Ana Nova',
                email: 'ana.nova@example.com',
                password: 'secret1',
                role: UserRole.ADMIN,
            })
        ).rejects.toMatchObject({
            statusCode: 400,
            message:
                'O perfil do usuário é definido automaticamente como ATENDENTE.',
        })

        expect(repository.findOneBy).not.toHaveBeenCalled()
        expect(hashPasswordMock).not.toHaveBeenCalled()
        expect(repository.save).not.toHaveBeenCalled()
    })

    it('rejeita cadastro com e-mail já utilizado', async () => {
        repository.findOneBy.mockResolvedValue(createUser())

        await expect(
            service.registerUser({
                name: 'Ana Nova',
                email: 'ana@example.com',
                password: 'secret1',
            })
        ).rejects.toMatchObject({ statusCode: 409 })

        expect(hashPasswordMock).not.toHaveBeenCalled()
        expect(repository.save).not.toHaveBeenCalled()
    })
})
