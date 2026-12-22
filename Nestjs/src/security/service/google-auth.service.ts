import { Injectable, Logger } from '@nestjs/common';
import { OAuth2Client, TokenPayload } from 'google-auth-library';
import { ConfigKey, configManager } from '@common/config';
import {
  GoogleAuthInvalidException,
  GoogleAuthNotConfiguredException,
} from '../security.exception';

export interface VerifiedGoogleProfile {
  googleId: string;
  email: string;
  prenom: string;
  nom: string;
}

@Injectable()
export class GoogleAuthService {
  private readonly logger = new Logger(GoogleAuthService.name);
  private readonly client = new OAuth2Client();

  getClientId(): string | null {
    const value = configManager.getValue(ConfigKey.GOOGLE_CLIENT_ID, false);
    const trimmed = value?.trim();
    return trimmed ? trimmed : null;
  }

  async verifyIdToken(idToken: string): Promise<VerifiedGoogleProfile> {
    const clientId = this.getClientId();
    if (!clientId) {
      throw new GoogleAuthNotConfiguredException();
    }

    let payload: TokenPayload | undefined;
    try {
      const ticket = await this.client.verifyIdToken({
        idToken,
        audience: clientId,
      });
      payload = ticket.getPayload();
    } catch (e) {
      this.logger.warn(
        `Échec de vérification du jeton Google : ${(e as Error).message}`,
      );
      throw new GoogleAuthInvalidException();
    }

    if (!payload?.sub || !payload.email || !payload.email_verified) {
      throw new GoogleAuthInvalidException();
    }

    const email = payload.email.trim().toLowerCase();
    const fullNameParts = (payload.name ?? '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const prenom = (
      payload.given_name?.trim() ||
      fullNameParts[0] ||
      email.split('@')[0]
    ).slice(0, 100);
    const nom = (
      payload.family_name?.trim() ||
      fullNameParts.slice(1).join(' ') ||
      '-'
    ).slice(0, 100);

    return {
      googleId: payload.sub,
      email,
      prenom,
      nom,
    };
  }
}
