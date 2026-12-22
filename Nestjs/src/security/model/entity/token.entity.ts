import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Utilisateur } from './utilisateur.entity';

@Entity('token')
export class Token {
    @PrimaryGeneratedColumn('uuid')
    token_id: string;

    @Column({ nullable: false })
    token: string;

    @Column({ nullable: false })
    refreshToken: string;

    @OneToOne(() => Utilisateur, { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'id_utilisateur' })
    utilisateur: Utilisateur;
}
