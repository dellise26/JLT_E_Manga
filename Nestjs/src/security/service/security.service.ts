import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  GoogleSignInDto,
  RefreshTokenDto,
  SignInDto,
  SignUpDto,
  UpdateAddressDto,
  UpdatePasswordDto,
  Utilisateur,
  UtilisateurRole,
} from '../model';
import { TokenService } from '../jwt/token.service';
import { GoogleAuthService } from './google-auth.service';
import { MailService } from '../../mail/mail.service';
import {
  AccountDisabledException,
  CredentialDeleteException,
  GoogleAccountConflictException,
  InvalidPasswordException,
  SignupException,
  UserAlreadyExistException,
  UserNotFoundException,
} from '../security.exception';
import { encryptPassword, comparePassword } from '../utils/password.decoder';

const normalizeEmail = (email: string): string => email.trim().toLowerCase();

const emptyToNull = (value?: string): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

@Injectable()
export class SecurityService {
  constructor(
    @InjectRepository(Utilisateur)
    private readonly repository: Repository<Utilisateur>,
    private readonly tokenService: TokenService,
    private readonly googleAuthService: GoogleAuthService,
    private readonly mailService: MailService,
  ) {}

  getGoogleClientId(): string | null {
    return this.googleAuthService.getClientId();
  }

  async detail(id: string): Promise<Utilisateur> {
    const utilisateur = await this.repository.findOneBy({ id_utilisateur: id });
    if (!utilisateur || !utilisateur.actif) {
      throw new UserNotFoundException();
    }

    return utilisateur;
  }

  async signIn(payload: SignInDto, adminOnly: boolean) {
    const utilisateur = await this.repository.findOneBy({
      email: normalizeEmail(payload.email),
    });
    const passwordOk =
      !!utilisateur?.mot_de_passe_hash &&
      (await comparePassword(payload.password, utilisateur.mot_de_passe_hash));

    if (
      !utilisateur ||
      !passwordOk ||
      !utilisateur.actif ||
      (adminOnly && utilisateur.role !== UtilisateurRole.ADMINISTRATEUR)
    ) {
      throw new UserNotFoundException();
    }

    return this.tokenService.getTokens(utilisateur);
  }

  async signup(payload: SignUpDto) {
    const email = normalizeEmail(payload.email);
    if (await this.repository.existsBy({ email })) {
      throw new UserAlreadyExistException();
    }

    let utilisateur: Utilisateur;
    try {
      utilisateur = await this.repository.save(
        this.repository.create({
          nom: payload.nom.trim(),
          prenom: payload.prenom.trim(),
          email,
          mot_de_passe_hash: await encryptPassword(payload.password),
          adresse: emptyToNull(payload.adresse),
          code_postal: emptyToNull(payload.code_postal),
          ville: emptyToNull(payload.ville),
        }),
      );
    } catch {
      throw new SignupException();
    }

    void this.mailService.sendBienvenue(utilisateur);
    return this.tokenService.getTokens(utilisateur);
  }

  async signInWithGoogle(payload: GoogleSignInDto) {
    const profile = await this.googleAuthService.verifyIdToken(
      payload.credential,
    );

    let utilisateur = await this.repository.findOneBy({
      google_id: profile.googleId,
    });

    if (utilisateur) {
      if (!utilisateur.actif) {
        throw new AccountDisabledException();
      }
      return this.tokenService.getTokens(utilisateur);
    }

    utilisateur = await this.repository.findOneBy({ email: profile.email });

    if (utilisateur) {
      if (!utilisateur.actif) {
        throw new AccountDisabledException();
      }
      if (utilisateur.google_id && utilisateur.google_id !== profile.googleId) {
        throw new GoogleAccountConflictException();
      }
      utilisateur.google_id = profile.googleId;
      try {
        utilisateur = await this.repository.save(utilisateur);
      } catch {
        throw new GoogleAccountConflictException();
      }
      return this.tokenService.getTokens(utilisateur);
    }

    try {
      utilisateur = await this.repository.save(
        this.repository.create({
          nom: profile.nom,
          prenom: profile.prenom,
          email: profile.email,
          mot_de_passe_hash: null,
          google_id: profile.googleId,
        }),
      );
    } catch {
      throw new SignupException();
    }

    void this.mailService.sendBienvenue(utilisateur);
    return this.tokenService.getTokens(utilisateur);
  }

  async refresh(payload: RefreshTokenDto) {
    return this.tokenService.refresh(payload);
  }

  async logout(utilisateur: Utilisateur): Promise<void> {
    await this.tokenService.deleteFor(utilisateur);
  }

  async updateAddress(
    utilisateur: Utilisateur,
    payload: UpdateAddressDto,
  ): Promise<Utilisateur> {
    utilisateur.adresse = emptyToNull(payload.adresse);
    utilisateur.code_postal = emptyToNull(payload.code_postal);
    utilisateur.ville = emptyToNull(payload.ville);
    return this.repository.save(utilisateur);
  }

  async updatePassword(
    utilisateur: Utilisateur,
    payload: UpdatePasswordDto,
  ): Promise<void> {
    const passwordOk =
      !!utilisateur.mot_de_passe_hash &&
      (await comparePassword(
        payload.currentPassword,
        utilisateur.mot_de_passe_hash,
      ));
    if (!passwordOk) {
      throw new InvalidPasswordException();
    }

    utilisateur.mot_de_passe_hash = await encryptPassword(payload.newPassword);
    await this.repository.save(utilisateur);
  }

  async delete(id: string): Promise<void> {
    try {
      const detail = await this.detail(id);
      await this.tokenService.deleteFor(detail);
      await this.repository.remove(detail);
    } catch {
      throw new CredentialDeleteException();
    }
  }
}
