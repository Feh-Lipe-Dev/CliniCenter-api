import { ClassConstructor, plainToInstance } from 'class-transformer'
import { validate } from 'class-validator'
import { ApiError } from '../middlewares/errorHandler'

export async function validateDto<T extends object>(
    dtoClass: ClassConstructor<T>,
    payload: Record<string, unknown>
): Promise<T> {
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
