import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity('pacientes')
export class Patient {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ type: 'varchar', name: 'nome' })
    name!: string

    @Column({ type: 'varchar', name: 'cpf', unique: true })
    cpf!: string

    @Column({ type: 'date', name: 'dataNascimento' })
    birthDate!: string

    @Column({ type: 'varchar', name: 'email' })
    email!: string

    @Column({ type: 'varchar', name: 'telefone', nullable: true })
    phone!: string | null
}
