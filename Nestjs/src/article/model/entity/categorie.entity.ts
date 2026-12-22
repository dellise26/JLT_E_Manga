import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('categorie')
export class Categorie {
  @PrimaryGeneratedColumn('uuid')
  id_categorie: string;

  @Column({ length: 100, unique: true })
  nom: string;
}
