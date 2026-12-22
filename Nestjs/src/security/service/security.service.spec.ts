import { SecurityService } from './security.service';
import { Utilisateur, UtilisateurRole } from '../model';
import {
  AccountDisabledException,
  GoogleAccountConflictException,
} from '../security.exception';

describe('SecurityService.signInWithGoogle', () => {
  let repository: {
    findOneBy: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let tokenService: { getTokens: jest.Mock };
  let googleAuthService: { verifyIdToken: jest.Mock; getClientId: jest.Mock };
  let mailService: { sendBienvenue: jest.Mock };
  let service: SecurityService;

  const googleProfile = {
    googleId: 'google-123',
    email: 'alice@gmail.com',
    prenom: 'Alice',
    nom: 'Dupont',
  };

  const tokens = { token: 'jwt', refreshToken: 'refresh' };

  beforeEach(() => {
    repository = {
      findOneBy: jest.fn(),
      create: jest.fn((data) => data),
      save: jest.fn(async (data) => data),
    };
    tokenService = {
      getTokens: jest.fn().mockResolvedValue(tokens),
    };
    googleAuthService = {
      verifyIdToken: jest.fn().mockResolvedValue(googleProfile),
      getClientId: jest.fn().mockReturnValue('client-id'),
    };
    mailService = { sendBienvenue: jest.fn() };
    service = new SecurityService(
      repository as any,
      tokenService as any,
      googleAuthService as any,
      mailService as any,
    );
  });

  it('signs in an existing user found by google_id', async () => {
    const existing: Partial<Utilisateur> = {
      id_utilisateur: 'u-1',
      google_id: 'google-123',
      email: 'alice@gmail.com',
      actif: true,
    };
    repository.findOneBy.mockResolvedValueOnce(existing);

    await expect(
      service.signInWithGoogle({ credential: 'id-token' }),
    ).resolves.toEqual(tokens);
    expect(tokenService.getTokens).toHaveBeenCalledWith(existing);
    expect(repository.save).not.toHaveBeenCalled();
    expect(mailService.sendBienvenue).not.toHaveBeenCalled();
  });

  it('rejects a disabled user found by google_id', async () => {
    repository.findOneBy.mockResolvedValueOnce({
      id_utilisateur: 'u-1',
      google_id: 'google-123',
      actif: false,
    });

    await expect(
      service.signInWithGoogle({ credential: 'id-token' }),
    ).rejects.toThrow(AccountDisabledException);
  });

  it('links google_id to an existing email/password account', async () => {
    const existing: Partial<Utilisateur> = {
      id_utilisateur: 'u-2',
      email: 'alice@gmail.com',
      google_id: null,
      mot_de_passe_hash: 'hashed',
      actif: true,
      role: UtilisateurRole.CLIENT,
    };
    repository.findOneBy
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(existing);

    await expect(
      service.signInWithGoogle({ credential: 'id-token' }),
    ).resolves.toEqual(tokens);
    expect(repository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id_utilisateur: 'u-2',
        google_id: 'google-123',
      }),
    );
  });

  it('throws GoogleAccountConflictException when email is already linked to another google_id', async () => {
    repository.findOneBy
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id_utilisateur: 'u-3',
        email: 'alice@gmail.com',
        google_id: 'other-google-id',
        actif: true,
      });

    await expect(
      service.signInWithGoogle({ credential: 'id-token' }),
    ).rejects.toThrow(GoogleAccountConflictException);
  });

  it('creates a new passwordless utilisateur when neither google_id nor email exists', async () => {
    repository.findOneBy
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null);

    await expect(
      service.signInWithGoogle({ credential: 'id-token' }),
    ).resolves.toEqual(tokens);
    expect(repository.create).toHaveBeenCalledWith({
      nom: 'Dupont',
      prenom: 'Alice',
      email: 'alice@gmail.com',
      mot_de_passe_hash: null,
      google_id: 'google-123',
    });
    expect(repository.save).toHaveBeenCalled();
    expect(mailService.sendBienvenue).toHaveBeenCalled();
  });
});
