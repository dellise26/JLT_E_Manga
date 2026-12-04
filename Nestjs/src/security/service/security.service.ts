import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Credential, RefreshTokenPayload, SignInPayload, SignupPayload } from '../model';
import { TokenService } from '../jwt/token.service';
import {
  UserNotFoundException,
  UserAlreadyExistException,
  SignupException,
  CredentialDeleteException,
} from '../security.exception';
import { encryptPassword, comparePassword } from '../utils/password.decoder';

@Injectable()
export class SecurityService {
  constructor(
    @InjectRepository(Credential)
    private readonly repository: Repository<Credential>,
    private readonly tokenService: TokenService,
  ) {}

  async detail(id: string): Promise<Credential> {
    const credential = await this.repository.findOneBy({ credential_id: id });
    if (!credential) {
      throw new UserNotFoundException();
    }

    return credential;
  }

  async signIn(payload: SignInPayload, isAdmin: boolean) {
    const credential = await this.repository.findOneBy({ username: payload.username, isAdmin });
    if (!credential?.password || !(await comparePassword(payload.password, credential.password))) {
      throw new UserNotFoundException();
    }

    return this.tokenService.getTokens(credential);
  }

  async signup(payload: SignupPayload) {
    const existing = await this.repository.findOneBy({ username: payload.username });
    if (existing) {
      throw new UserAlreadyExistException();
    }

    try {
      const credential = await this.repository.save(this.repository.create({
        username: payload.username,
        password: await encryptPassword(payload.password),
        mail: payload.mail,
      }));
      return this.tokenService.getTokens(credential);
    } catch {
      throw new SignupException();
    }
  }

  async refresh(payload: RefreshTokenPayload) {
    return this.tokenService.refresh(payload);
  }

  async logout(credential: Credential): Promise<void> {
    await this.tokenService.deleteFor(credential);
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
