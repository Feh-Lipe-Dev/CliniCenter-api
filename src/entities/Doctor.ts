import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
} from 'typeorm'
import { Specialty } from './Specialty'
import { Appointment } from './Appointment'

@Entity('medicos')
export class Doctor {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ type: 'varchar', name: 'nome' })
    name!: string

    @Column({ type: 'varchar', name: 'crm', unique: true })
    crm!: string

    @Column({ type: 'varchar', name: 'email' })
    email!: string

    @Column({ type: 'varchar', name: 'telefone', nullable: true })
    phone!: string | null

    @Column({ type: 'uuid', name: 'especialidadeId' })
    specialtyId!: string

    @ManyToOne(() => Specialty, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'especialidadeId' })
    specialty!: Specialty

    @OneToMany(() => Appointment, (appointment) => appointment.doctor)
    appointments!: Appointment[]
}
