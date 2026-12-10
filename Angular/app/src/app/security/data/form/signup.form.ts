import { FormControl } from '@angular/forms';

export interface SignUpForm {
  nom: FormControl<string>;
  prenom: FormControl<string>;
  email: FormControl<string>;
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
  adresse: FormControl<string>;
  code_postal: FormControl<string>;
  ville: FormControl<string>;
}
