import { Transform } from 'class-transformer'
import {
    IsNotEmpty,
    IsString,
    ValidateIf,
    IsOptional,
} from 'class-validator'

export class UpdateSpecialtyDTO {
    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'nome deve ser um texto.' })
    @IsNotEmpty({ message: 'nome não pode ser vazio.' })
    name?: string

    @IsOptional()
    @IsString({ message: 'descrição deve ser um texto.' })
    description?: string | null
}
