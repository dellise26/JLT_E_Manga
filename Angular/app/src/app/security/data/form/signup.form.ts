import { FormControl } from '@angular/forms';

export interface SignUpForm {
  nom: FormControl<string>;
  prenom: FormControl<string>;
  email: FormControl<string>;
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
  conditions: FormControl<boolean>;
  adresse: FormControl<string>;
  code_postal: FormControl<string>;
  ville: FormControl<string>;
}
