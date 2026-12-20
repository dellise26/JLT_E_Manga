import {
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';
import { ApiResponse } from '@shared/core/model/types';
import { AuthService } from '../../service/auth.service';

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleIdentityAccountsId {
  initialize(config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
  }): void;
  renderButton(
    parent: HTMLElement,
    options: {
      type?: 'standard' | 'icon';
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      logo_alignment?: 'left' | 'center';
      width?: number;
      locale?: string;
    },
  ): void;
}

interface GoogleWindow extends Window {
  google?: {
    accounts?: {
      id?: GoogleIdentityAccountsId;
    };
  };
}

let googleScriptPromise: Promise<void> | null = null;

function loadGoogleIdentityScript(): Promise<void> {
  const win = window as GoogleWindow;
  if (win.google?.accounts?.id) {
    return Promise.resolve();
  }
  if (googleScriptPromise) {
    return googleScriptPromise;
  }

  googleScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      googleScriptPromise = null;
      reject(new Error('Impossible de charger Google Identity Services.'));
    };
    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

export function getGoogleAuthErrorMessage(res: ApiResponse): string {
  switch (res.code) {
    case 'ACCOUNT_DISABLED':
      return 'Ce compte est désactivé.';
    case 'GOOGLE_ACCOUNT_CONFLICT':
      return 'Cette adresse e-mail est déjà associée à un autre compte Google.';
    case 'GOOGLE_AUTH_NOT_CONFIGURED':
      return 'La connexion Google n’est pas encore configurée sur le serveur.';
    case 'GOOGLE_AUTH_INVALID':
      return 'La vérification Google a échoué, réessayez.';
    default:
      return 'Impossible de se connecter avec Google pour le moment.';
  }
}

@Component({
  selector: 'app-google-sign-in-button',
  standalone: true,
  templateUrl: './google-sign-in-button.html',
  styleUrl: './google-sign-in-button.scss',
})
export class GoogleSignInButtonComponent {
  private readonly authService = inject(AuthService);
  private readonly ngZone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly buttonContainer =
    viewChild.required<ElementRef<HTMLElement>>('buttonContainer');

  readonly text = input<'signin_with' | 'signup_with' | 'continue_with'>(
    'continue_with',
  );
  readonly credentialReceived = output<string>();

  readonly ready = signal(false);
  readonly missingClientIdInDev = signal(false);
  private destroyed = false;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
    });

    afterNextRender(() => {
      void this.initGoogleButton();
    });
  }

  private async initGoogleButton(): Promise<void> {
    const clientId = await firstValueFrom(
      this.authService
        .getGoogleClientId()
        .pipe(takeUntilDestroyed(this.destroyRef)),
    ).catch(() => null);

    if (!clientId || this.destroyed) {
      if (!environment.production && !this.destroyed) {
        this.missingClientIdInDev.set(true);
      }
      return;
    }

    try {
      await loadGoogleIdentityScript();
    } catch {
      return;
    }

    const googleId = (window as GoogleWindow).google?.accounts?.id;
    if (!googleId || this.destroyed) {
      return;
    }

    const container = this.buttonContainer().nativeElement;
    // Mesurer l'hôte (toujours affiché) pour éviter un clientWidth de 0 avant le rendu de [hidden].
    const hostWidth = this.host.nativeElement.clientWidth || 360;
    const width = Math.max(200, Math.min(400, Math.floor(hostWidth)));
    this.ready.set(true);

    googleId.initialize({
      client_id: clientId,
      callback: (response: GoogleCredentialResponse) => {
        if (!response.credential) {
          return;
        }
        this.ngZone.run(() => {
          this.credentialReceived.emit(response.credential!);
        });
      },
    });

    container.innerHTML = '';
    googleId.renderButton(container, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text: this.text(),
      shape: 'rectangular',
      logo_alignment: 'left',
      width,
      locale: 'fr',
    });
  }
}
