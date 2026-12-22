import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Article } from './article.entity';

@Entity('promotion')
@Check(`"pourcentage" >= 1 AND "pourcentage" <= 90`)
@Check(`"date_debut" <= "date_fin"`)
export class Promotion {
  @PrimaryGeneratedColumn('uuid')
  id_promotion: string;

  @ManyToOne(() => Article, (article) => article.promotions, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_article' })
  article: Article;

  @Column('smallint')
  pourcentage: number;

  @Column('date')
  date_debut: string;

  @Column('date')
  date_fin: string;
}
