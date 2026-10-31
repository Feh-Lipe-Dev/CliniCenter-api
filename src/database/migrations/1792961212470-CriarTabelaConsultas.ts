import { MigrationInterface, QueryRunner } from 'typeorm'

export class CriarTabelaConsultas1792961212470 implements MigrationInterface {
    name = 'CriarTabelaConsultas1792961212470'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TYPE consultas_status_enum AS ENUM (
                'agendada',
                'realizada',
                'cancelada'
            )
        `)
        await queryRunner.query(`
            CREATE TABLE consultas (
                id uuid NOT NULL DEFAULT uuid_generate_v4(),
                "medicoId" uuid NOT NULL,
                "pacienteId" uuid NOT NULL,
                "dataHora" timestamp NOT NULL,
                status consultas_status_enum NOT NULL DEFAULT 'agendada',
                observacoes character varying,
                CONSTRAINT "PK_consultas" PRIMARY KEY (id),
                CONSTRAINT "FK_consultas_medicos" FOREIGN KEY ("medicoId")
                    REFERENCES medicos(id)
                    ON DELETE RESTRICT
                    ON UPDATE NO ACTION,
                CONSTRAINT "FK_consultas_pacientes" FOREIGN KEY ("pacienteId")
                    REFERENCES pacientes(id)
                    ON DELETE RESTRICT
                    ON UPDATE NO ACTION
            )
        `)
        await queryRunner.query(`
            CREATE UNIQUE INDEX "UQ_consultas_medico_dataHora_agendada"
            ON consultas ("medicoId", "dataHora")
            WHERE status = 'agendada'
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS consultas`)
        await queryRunner.query(`DROP TYPE IF EXISTS consultas_status_enum`)
    }
}
