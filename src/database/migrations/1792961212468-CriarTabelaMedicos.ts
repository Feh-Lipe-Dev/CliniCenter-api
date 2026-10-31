import { MigrationInterface, QueryRunner } from 'typeorm'

export class CriarTabelaMedicos1792961212468 implements MigrationInterface {
    name = 'CriarTabelaMedicos1792961212468'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE medicos (
                id uuid NOT NULL DEFAULT uuid_generate_v4(),
                nome character varying NOT NULL,
                crm character varying NOT NULL,
                email character varying NOT NULL,
                telefone character varying,
                "especialidadeId" uuid NOT NULL,
                CONSTRAINT "PK_medicos" PRIMARY KEY (id),
                CONSTRAINT "UQ_medicos_crm" UNIQUE (crm),
                CONSTRAINT "FK_medicos_especialidades" FOREIGN KEY ("especialidadeId")
                    REFERENCES especialidades(id)
                    ON DELETE RESTRICT
                    ON UPDATE NO ACTION
            )
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS medicos`)
    }
}
