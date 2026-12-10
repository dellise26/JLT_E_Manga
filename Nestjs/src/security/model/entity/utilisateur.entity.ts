import { Exclude } from 'class-transformer';
import { Check, Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum UtilisateurRole {
  CLIENT = 'client',
  ADMINISTRATEUR = 'administrateur',
}

@Entity('utilisateur')
@Check(`"email" = lower(btrim("email"))`)
@Check(`"role" IN ('client', 'administrateur')`)
@Check(`"mot_de_passe_hash" IS NOT NULL OR "google_id" IS NOT NULL`)
export class Utilisateur {
  @PrimaryGeneratedColumn('uuid')
  id_utilisateur: string;

  @Column({ type: 'varchar', length: 100 })
  nom: string;

  @Column({ type: 'varchar', length: 100 })
  prenom: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Exclude({ toPlainOnly: true })
  @Column({ type: 'varchar', length: 255, nullable: true })
  mot_de_passe_hash: string | null;

  @Exclude({ toPlainOnly: true })
  @Column({ type: 'varchar', length: 255, nullable: true, unique: true })
  google_id: string | null;

  @Column({ type: 'varchar', length: 20, default: UtilisateurRole.CLIENT })
  role: UtilisateurRole;

  @Column({ type: 'varchar', length: 255, nullable: true })
  adresse: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  code_postal: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  ville: string | null;

  @Column({ type: 'boolean', default: true })
  actif: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  date_inscription: Date;
}
