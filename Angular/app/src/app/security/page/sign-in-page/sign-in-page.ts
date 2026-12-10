import { Component, computed, signal, WritableSignal, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FloatingLabelInputComponent } from '@shared/ui/form/floating-label-input/floating-label-input';
import { LabelWithParamComponent } from '@shared/ui/text/component/label-with-param/label-with-param';
import { SiteHeaderComponent } from '@shared/ui/header';
import { FormError } from '@shared/ui/form/type';
import { getFormValidationErrors, handleFormError } from '@shared/ui/form/helper';
import { AppRoutes } from '@shared/routes/enum';
import { AuthService } from '../../service/auth.service';
import { SignInDto } from '../../data/dto/signin.dto';
import { SignInForm } from '../../data/form/signin.form';

@Component({
  selector: 'app-sign-in-page',
  standalone: true,
  imports: [FloatingLabelInputComponent, ReactiveFormsModule, LabelWithParamComponent, RouterLink, SiteHeaderComponent],
  templateUrl: './sign-in-page.html',
  styleUrl: '../auth-page.scss'
})
export class SignInPageComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  formGroup!: FormGroup<SignInForm>;
  errors: WritableSignal<FormError[]> = signal([]);
  submitted: WritableSignal<boolean> = signal(false);
  loading: WritableSignal<boolean> = signal(false);
  loginFailed: WritableSignal<boolean> = signal(false);
  // On n'affiche que les erreurs des champs déjà modifiés (ou toutes après un essai d'envoi)
  visibleErrors = computed(() =>
    this.errors().filter((e) => this.submitted() || this.get(e.control).dirty));

  constructor() {
    this.initFormGroup();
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
    this.loginFailed.set(false);
    this.loading.set(true);
    const value = this.formGroup.getRawValue();
    const payload: SignInDto = {
      email: value.email.trim().toLowerCase(),
      password: value.password
    };
    this.authService.signIn(payload).subscribe((res) => {
      this.loading.set(false);
      if (res.result) {
        this.router.navigate([AppRoutes.AUTHENTICATED]);
      } else {
        this.loginFailed.set(true);
      }
    });
  }

  private initFormGroup(): void {
    this.formGroup = new FormGroup<SignInForm>({
      email: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
      password: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] })
    });
  }
}
