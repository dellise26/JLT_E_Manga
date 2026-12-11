import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

type InformationPage = 'upcoming' | 'gifts' | 'contact' | 'terms';

const titles: Record<InformationPage, string> = {
  upcoming: 'À paraître',
  gifts: 'Coffrets',
  contact: 'Contact',
  terms: 'Conditions générales de vente',
};

@Component({
  selector: 'app-storefront-information',
  imports: [RouterLink],
  templateUrl: './information.html',
  styleUrl: './information.scss',
})
export class StorefrontInformationComponent {
  readonly page = input.required<InformationPage>();
  readonly title = computed(() => titles[this.page()]);
}
