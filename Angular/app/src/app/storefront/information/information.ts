import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

type InformationPage = 'gifts' | 'contact';

const titles: Record<InformationPage, string> = {
  gifts: 'Coffrets',
  contact: 'Contact',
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
