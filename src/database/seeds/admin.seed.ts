import { isEmail } from 'class-validator'
import { AppDataSource } from '../data-source'
import { User, UserRole } from '../../entities/User'
import { hashPassword } from '../../utils/bcrypt'

function getAdminSeedConfig(): {
    name: string
    email: string
    password: string
} {
    const name = process.env.ADMIN_NAME?.trim()
    const email = process.env.ADMIN_EMAIL?.trim()
    const password = process.env.ADMIN_PASSWORD

    if (!name || !email || !password) {
        throw new Error(
            'Configure ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD antes de executar o seed.'
        )
    }

    if (name.length < 3 || name.length > 50) {
        throw new Error('ADMIN_NAME deve ter entre 3 e 50 caracteres.')
    }

    if (!isEmail(email)) {
        throw new Error('ADMIN_EMAIL deve conter um e-mail válido.')
    }

    if (password.length < 6 || password.length > 72) {
        throw new Error('ADMIN_PASSWORD deve ter entre 6 e 72 caracteres.')
    }

    return { name, email, password }
}

async function seedAdmin(): Promise<void> {
    const config = getAdminSeedConfig()
    let initialized = false

    try {
        await AppDataSource.initialize()
        initialized = true

        const userRepository = AppDataSource.getRepository(User)
        const existingUser = await userRepository.findOneBy({
            email: config.email,
        })

        if (existingUser) {
            if (existingUser.role !== UserRole.ADMIN) {
                throw new Error(
                    'O e-mail informado já pertence a um usuário que não é administrador.'
                )
            }

            console.info('O administrador informado já existe; nenhuma alteração foi feita.')
            return
        }

        const admin = userRepository.create({
            name: config.name,
            email: config.email,
            password: await hashPassword(config.password),
            role: UserRole.ADMIN,
        })

        await userRepository.save(admin)
        console.info(`Administrador criado com sucesso: ${config.email}`)
    } finally {
        if (initialized) {
            await AppDataSource.destroy()
        }
    }
}

seedAdmin().catch((error: unknown) => {
    const message =
        error instanceof Error ? error.message : 'Erro inesperado ao criar administrador.'
    console.error(`Falha no seed do administrador: ${message}`)
    process.exitCode = 1
})
