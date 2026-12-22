import { Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ArticleType } from '../../enum';
import { Categorie } from './categorie.entity';
import { Promotion } from './promotion.entity';

@Entity('article')
@Check(`"type" IN ('livre', 'goodie')`)
@Check(`"prix" >= 0`)
@Check(`"stock" >= 0`)
export class Article {
  @PrimaryGeneratedColumn('uuid')
  id_article: string;

  @ManyToOne(() => Categorie, { eager: true, nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_categorie' })
  categorie: Categorie;

  @Column({ length: 255 })
  titre: string;

  @Column('text', { nullable: true })
  description: string | null;

  @Column({ length: 10 })
  type: ArticleType;

  @Column('varchar', { length: 20, nullable: true, unique: true })
  isbn: string | null;

  @Column('numeric', { precision: 10, scale: 2, transformer: { to: (v: number) => v, from: (v: string) => parseFloat(v) } })
  prix: number;

  @Column({ default: 0 })
  stock: number;

  @Column('text', { nullable: true })
  image: string | null;

  @Column('date', { nullable: true })
  date_sortie: string | null;

  @Column({ default: false })
  precommande: boolean;

  @Column({ default: true })
  actif: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  date_ajout: Date;

  @OneToMany(() => Promotion, (promotion) => promotion.article)
  promotions: Promotion[];
}
