import { Component, effect, inject, signal, WritableSignal } from '@angular/core';
import { DatePipe } from '@angular/common';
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
import { AuthService } from '@security/service';
import { FloatingLabelInputComponent } from '@shared/ui/form/floating-label-input/floating-label-input';

const matchNewPasswordValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const newPassword = control.parent?.get('newPassword')?.value;
  return control.value && control.value !== newPassword ? { mismatch: true } : null;
};

@Component({
  selector: 'app-dashboard-home-page',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule, FloatingLabelInputComponent],
  templateUrl: './dashboard-home-page.html',
  styleUrl: './dashboard-home-page.scss'
})
export class DashboardHomePageComponent {
  private readonly authService = inject(AuthService);

  readonly user = this.authService.currentUser$;

  readonly addressForm = new FormGroup({
    adresse: new FormControl<string>('', { nonNullable: true, validators: [Validators.maxLength(255)] }),
    code_postal: new FormControl<string>('', { nonNullable: true, validators: [Validators.maxLength(20)] }),
    ville: new FormControl<string>('', { nonNullable: true, validators: [Validators.maxLength(100)] })
  });

  readonly passwordForm = new FormGroup({
    currentPassword: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    newPassword: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8), Validators.maxLength(72), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)/)]
    }),
    confirmNewPassword: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, matchNewPasswordValidator]
    })
  });

  readonly addressSaving: WritableSignal<boolean> = signal(false);
  readonly addressSuccess: WritableSignal<string> = signal('');
  readonly addressError: WritableSignal<string> = signal('');

  readonly passwordSaving: WritableSignal<boolean> = signal(false);
  readonly passwordSubmitted: WritableSignal<boolean> = signal(false);
  readonly passwordSuccess: WritableSignal<string> = signal('');
  readonly passwordError: WritableSignal<string> = signal('');

  constructor() {
    effect(() => {
      const current = this.user();
      if (current) {
        this.addressForm.patchValue({
          adresse: current.adresse ?? '',
          code_postal: current.code_postal ?? '',
          ville: current.ville ?? ''
        });
      }
    });

    this.passwordForm.controls.newPassword.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() =>
        this.passwordForm.controls.confirmNewPassword.updateValueAndValidity({ emitEvent: false })
      );
  }

  onSaveAddress(): void {
    this.addressSuccess.set('');
    this.addressError.set('');
    if (this.addressForm.invalid) {
      this.addressError.set('Certains champs dépassent la longueur autorisée.');
      return;
    }

    this.addressSaving.set(true);
    const { adresse, code_postal, ville } = this.addressForm.getRawValue();
    this.authService
      .updateAddress({
        adresse: adresse.trim(),
        code_postal: code_postal.trim(),
        ville: ville.trim()
      })
      .subscribe((res) => {
        this.addressSaving.set(false);
        if (res.result) {
          this.addressSuccess.set('Adresse mise à jour.');
        } else {
          this.addressError.set('Impossible de mettre à jour votre adresse.');
        }
      });
  }

  onSavePassword(): void {
    this.passwordSubmitted.set(true);
    this.passwordSuccess.set('');
    this.passwordError.set('');

    if (this.passwordForm.invalid) {
      return;
    }

    this.passwordSaving.set(true);
    const { currentPassword, newPassword } = this.passwordForm.getRawValue();
    this.authService.updatePassword({ currentPassword, newPassword }).subscribe((res) => {
      this.passwordSaving.set(false);
      if (res.result) {
        this.passwordSuccess.set('Mot de passe mis à jour.');
        this.passwordSubmitted.set(false);
        this.passwordForm.reset();
      } else if (res.code === 'INVALID_PASSWORD') {
        this.passwordError.set('Le mot de passe actuel est incorrect.');
      } else {
        this.passwordError.set('Impossible de modifier le mot de passe.');
      }
    });
  }
}
