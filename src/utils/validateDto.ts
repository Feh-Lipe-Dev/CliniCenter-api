import { ClassConstructor, plainToInstance } from 'class-transformer'
import { validate } from 'class-validator'
import { ApiError } from '../middlewares/errorHandler'

export async function validateDto<T extends object>(
    dtoClass: ClassConstructor<T>,
    payload: unknown
): Promise<T> {
    if (
        typeof payload !== 'object' ||
        payload === null ||
        Array.isArray(payload)
    ) {
        throw new ApiError(400, 'O corpo da requisição deve ser um objeto JSON.')
    }

    const dto = plainToInstance(dtoClass, payload)
    const errors = await validate(dto)

    if (errors.length > 0) {
        const messages = errors.flatMap((error) =>
            Object.values(error.constraints ?? {})
        )
        throw new ApiError(400, messages.join('; '))
    }

    return dto
}
