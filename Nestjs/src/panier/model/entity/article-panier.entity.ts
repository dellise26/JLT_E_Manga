import { Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Article } from '../../../article/model/entity';
import { Utilisateur } from '../../../security/model/entity';

@Entity('article_panier')
@Unique(['id_utilisateur', 'id_article'])
@Check(`"quantite" > 0`)
export class ArticlePanier {
  @PrimaryGeneratedColumn('uuid')
  id_article_panier: string;

  @Column('uuid')
  id_utilisateur: string;

  @ManyToOne(() => Utilisateur, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_utilisateur' })
  utilisateur: Utilisateur;

  @Column('uuid')
  id_article: string;

  @ManyToOne(() => Article, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_article' })
  article: Article;

  @Column()
  quantite: number;

  @CreateDateColumn({ type: 'timestamptz' })
  date_ajout: Date;
}
