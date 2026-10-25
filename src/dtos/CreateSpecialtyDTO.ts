import { Transform } from 'class-transformer'
import { IsNotEmpty, IsOptional, IsString } from 'class-validator'

export class CreateSpecialtyDTO {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'nome deve ser um texto.' })
    @IsNotEmpty({ message: 'nome é obrigatório.' })
    name!: string

    @IsOptional()
    @IsString({ message: 'descrição deve ser um texto.' })
    description?: string | null
}
