import { Component, computed, signal } from '@angular/core';
import { SiteHeaderComponent } from '@shared/ui/header';

type Category = 'Manga' | 'Goodie';
type Filter = 'Tous' | Category;

interface Product {
  name: string;
  detail: string;
  category: Category;
  image: string;
  color: string;
}

const onePiece: Product = {
  name: 'One Piece', detail: 'Tome 1 · Eiichiro Oda', category: 'Manga',
  image: 'onepiece.jpg', color: 'lemon',
};
const jujutsu: Product = {
  name: 'Jujutsu Kaisen', detail: 'Tome 1 · Gege Akutami', category: 'Manga',
  image: 'jujutsu.jpg', color: 'lilac',
};
const dragonBall: Product = {
  name: 'Dragon Ball', detail: 'Tome 1 · Akira Toriyama', category: 'Manga',
  image: 'dragonball.jpg', color: 'peach',
};
const naruto: Product = {
  name: 'Naruto', detail: 'Tome 1 · Masashi Kishimoto', category: 'Manga',
  image: 'naruto.jpg', color: 'mint',
};
const luffy: Product = {
  name: 'Pop! Monkey D. Luffy', detail: 'Figurine · Funko', category: 'Goodie',
  image: 'luffy.png', color: 'lilac',
};

@Component({
  selector: 'app-home',
  imports: [SiteHeaderComponent],
  templateUrl: './home.html',
  styleUrls: ['./home.scss', './home-selection.scss'],
})
export class HomeComponent {
  readonly featured = [
    { product: onePiece, title: 'Cap sur Grand Line', description: 'Embarque avec Luffy dès le premier tome.' },
    { product: jujutsu, title: 'Place aux exorcistes', description: 'Entre dans l’univers de Yuji et des fléaux.' },
    { product: luffy, title: 'Luffy quitte les pages', description: 'Le capitaine au chapeau de paille débarque en figurine.' },
  ];
  readonly slideIndex = signal(0);
  readonly slide = computed(() => this.featured[this.slideIndex()]);
  readonly filters: readonly Filter[] = ['Tous', 'Manga', 'Goodie'];
  readonly currentFilter = signal<Filter>('Tous');
  readonly products = computed(() => {
    const selection = [onePiece, jujutsu, dragonBall, naruto, luffy];
    const filter = this.currentFilter();
    return filter === 'Tous' ? selection : selection.filter((product) => product.category === filter);
  });

  changeSlide(offset: number): void {
    this.slideIndex.update((index) => (index + offset + this.featured.length) % this.featured.length);
  }
}
