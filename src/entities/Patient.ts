import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm'
import { Appointment } from './Appointment'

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

    @OneToMany(() => Appointment, (appointment) => appointment.patient)
    appointments!: Appointment[]
}
