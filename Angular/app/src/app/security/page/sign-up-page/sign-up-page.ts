import { Component, computed, signal, WritableSignal, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FloatingLabelInputComponent } from '@shared/ui/form/floating-label-input/floating-label-input';
import { LabelWithParamComponent } from '@shared/ui/text/component/label-with-param/label-with-param';
import { FormError } from '@shared/ui/form/type';
import { getFormValidationErrors, handleFormError } from '@shared/ui/form/helper';
import { AppRoutes } from '@shared/routes/enum';
import { AuthService } from '../../service/auth.service';
import { SignUpDto } from '../../data/dto/signup.dto';
import { SignUpForm } from '../../data/form/signup.form';
import {
  GoogleSignInButtonComponent,
  getGoogleAuthErrorMessage,
} from '../../component/google-sign-in-button/google-sign-in-button';

// Le champ de confirmation doit être identique au champ "password" du même formulaire
const matchPasswordValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const password = control.parent?.get('password')?.value;
  return control.value && control.value !== password ? { mismatch: true } : null;
};

@Component({
  selector: 'app-sign-up-page',
  standalone: true,
  imports: [
    FloatingLabelInputComponent,
    ReactiveFormsModule,
    LabelWithParamComponent,
    RouterLink,
    GoogleSignInButtonComponent,
  ],
  templateUrl: './sign-up-page.html',
  styleUrl: '../auth-page.scss'
})
export class SignUpPageComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  formGroup!: FormGroup<SignUpForm>;
  errors: WritableSignal<FormError[]> = signal([]);
  submitted: WritableSignal<boolean> = signal(false);
  loading: WritableSignal<boolean> = signal(false);
  // Message d'erreur renvoyé après l'appel API ('' = pas d'erreur)
  signUpFailed: WritableSignal<string> = signal('');
  // On n'affiche que les erreurs des champs déjà modifiés (ou toutes après un essai d'envoi)
  visibleErrors = computed(() =>
    this.errors().filter((e) => this.submitted() || this.get(e.control).dirty));

  constructor() {
    this.initFormGroup();
    // Si le mot de passe change, on revérifie la confirmation
    this.get('password').valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.get('confirmPassword').updateValueAndValidity({ emitEvent: false }));
    handleFormError(this.formGroup, this.errors);
  }

  get(key: string): FormControl<any> {
    return this.formGroup.get(key)! as FormControl<any>;
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (this.formGroup.invalid) {
      this.errors.set(getFormValidationErrors(this.formGroup));
      return;
    }
    this.signUpFailed.set('');
    this.loading.set(true);
    const value = this.formGroup.getRawValue();
    const payload: SignUpDto = {
      nom: value.nom.trim(),
      prenom: value.prenom.trim(),
      email: value.email.trim().toLowerCase(),
      password: value.password,
      adresse: value.adresse.trim() || undefined,
      code_postal: value.code_postal.trim() || undefined,
      ville: value.ville.trim() || undefined
    };
    this.authService.signUp(payload).subscribe((res) => {
      this.loading.set(false);
      if (res.result) {
        this.router.navigate([AppRoutes.AUTHENTICATED]);
      } else if (res.code === 'USER_ALREADY_EXIST') {
        this.signUpFailed.set('Cette adresse e-mail est déjà utilisée');
      } else if (res.paramError) {
        this.signUpFailed.set('Certaines informations sont invalides');
      } else {
        this.signUpFailed.set('Impossible de créer le compte, réessayez plus tard');
      }
    });
  }

  onGoogleCredential(credential: string): void {
    this.signUpFailed.set('');
    this.loading.set(true);
    this.authService.signInWithGoogle(credential).subscribe((res) => {
      this.loading.set(false);
      if (res.result) {
        this.router.navigate([AppRoutes.AUTHENTICATED]);
      } else {
        this.signUpFailed.set(getGoogleAuthErrorMessage(res));
      }
    });
  }

  private initFormGroup(): void {
    this.formGroup = new FormGroup<SignUpForm>({
      nom: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
      prenom: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
      email: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(255)] }),
      password: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8), Validators.maxLength(72)] }),
      confirmPassword: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, matchPasswordValidator] }),
      adresse: new FormControl<string>('', { nonNullable: true, validators: [Validators.maxLength(255)] }),
      code_postal: new FormControl<string>('', { nonNullable: true, validators: [Validators.maxLength(20)] }),
      ville: new FormControl<string>('', { nonNullable: true, validators: [Validators.maxLength(100)] })
    });
  }
}
