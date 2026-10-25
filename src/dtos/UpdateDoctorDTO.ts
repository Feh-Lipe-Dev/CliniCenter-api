import { Transform } from 'class-transformer'
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    ValidateIf,
} from 'class-validator'

export class UpdateDoctorDTO {
    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'nome deve ser um texto.' })
    @IsNotEmpty({ message: 'nome não pode ser vazio.' })
    name?: string

    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'CRM deve ser um texto.' })
    @IsNotEmpty({ message: 'CRM não pode ser vazio.' })
    crm?: string

    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsEmail({}, { message: 'e-mail em formato inválido.' })
    email?: string

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString({ message: 'telefone deve ser um texto.' })
    phone?: string | null

    @ValidateIf((_object, value) => value !== undefined)
    @IsUUID('4', { message: 'especialidadeId deve ser um UUID válido.' })
    specialtyId?: string
}
