import { Transform } from 'class-transformer'
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
} from 'class-validator'

export class CreateDoctorDTO {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'nome deve ser um texto.' })
    @IsNotEmpty({ message: 'nome é obrigatório.' })
    name!: string

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'CRM deve ser um texto.' })
    @IsNotEmpty({ message: 'CRM é obrigatório.' })
    crm!: string

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsEmail({}, { message: 'e-mail em formato inválido.' })
    email!: string

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'telefone deve ser um texto.' })
    phone?: string | null

    @IsUUID('4', { message: 'especialidadeId deve ser um UUID válido.' })
    specialtyId!: string
}
