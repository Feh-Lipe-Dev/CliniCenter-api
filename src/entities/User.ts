import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn
} from 'typeorm';

export enum UserRole {
    ATENDENTE = "ATENDENTE",
    ADMIN = "ADMIN"
}

@Entity("usuarios")
export class User {
    @PrimaryGeneratedColumn("uuid")
    id!: string

    @Column({ type: "varchar", name: "nome" })
    name!: string

    @Column({ type: "varchar", unique: true })
    email!: string

    @Column({ type: "varchar", name: "senha" })
    password!: string

    @Column({
        type: "enum",
        enum: UserRole,
        default: UserRole.ATENDENTE
    })
    role!: UserRole

    @CreateDateColumn({ name: "criadoEm" })
    createdAt!: Date
}
