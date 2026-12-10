import { BeforeInsert, Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { ulid } from 'ulid';
import { Utilisateur } from './utilisateur.entity';

@Entity()
export class Token {
    @PrimaryColumn('varchar', { length: 26 })
    token_id: string;

    @Column({ nullable: false })
    token: string;

    @Column({ nullable: false })
    refreshToken: string;

    @OneToOne(() => Utilisateur, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'id_utilisateur' })
    utilisateur: Utilisateur;

    @BeforeInsert()
    generateId(): void {
        if (!this.token_id) {
            this.token_id = ulid();
        }
    }
}
