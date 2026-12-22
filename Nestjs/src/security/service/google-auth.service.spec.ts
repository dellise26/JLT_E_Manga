import { OAuth2Client } from 'google-auth-library';
import { configManager } from '@common/config';
import { GoogleAuthService } from './google-auth.service';
import {
  GoogleAuthInvalidException,
  GoogleAuthNotConfiguredException,
} from '../security.exception';

describe('GoogleAuthService', () => {
  let service: GoogleAuthService;
  let getValueSpy: jest.SpyInstance;
  let verifySpy: jest.SpyInstance;

  beforeEach(() => {
    service = new GoogleAuthService();
    getValueSpy = jest.spyOn(configManager, 'getValue');
    verifySpy = jest.spyOn(OAuth2Client.prototype, 'verifyIdToken');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns null when GOOGLE_CLIENT_ID is not configured', () => {
    getValueSpy.mockReturnValue(undefined as any);
    expect(service.getClientId()).toBeNull();
  });

  it('throws GoogleAuthNotConfiguredException when verifying without client id', async () => {
    getValueSpy.mockReturnValue('');
    await expect(service.verifyIdToken('fake-token')).rejects.toThrow(
      GoogleAuthNotConfiguredException,
    );
  });

  it('normalizes email and names from a valid verified Google payload', async () => {
    getValueSpy.mockReturnValue('client-123.apps.googleusercontent.com');
    verifySpy.mockResolvedValue({
      getPayload: () => ({
        sub: 'google-sub-1',
        email: '  Alice.Dupont@Gmail.com  ',
        email_verified: true,
        given_name: 'Alice',
        family_name: 'Dupont',
      }),
    });

    await expect(service.verifyIdToken('valid-token')).resolves.toEqual({
      googleId: 'google-sub-1',
      email: 'alice.dupont@gmail.com',
      prenom: 'Alice',
      nom: 'Dupont',
    });
    expect(verifySpy).toHaveBeenCalledWith({
      idToken: 'valid-token',
      audience: 'client-123.apps.googleusercontent.com',
    });
  });

  it('rejects tokens whose email is not verified', async () => {
    getValueSpy.mockReturnValue('client-123.apps.googleusercontent.com');
    verifySpy.mockResolvedValue({
      getPayload: () => ({
        sub: 'google-sub-1',
        email: 'alice@gmail.com',
        email_verified: false,
      }),
    });

    await expect(service.verifyIdToken('unverified-token')).rejects.toThrow(
      GoogleAuthInvalidException,
    );
  });

  it('falls back gracefully when Google omits family_name and given_name', async () => {
    getValueSpy.mockReturnValue('client-123.apps.googleusercontent.com');
    verifySpy.mockResolvedValue({
      getPayload: () => ({
        sub: 'google-sub-2',
        email: 'solo@example.com',
        email_verified: true,
      }),
    });

    await expect(service.verifyIdToken('minimal-token')).resolves.toEqual({
      googleId: 'google-sub-2',
      email: 'solo@example.com',
      prenom: 'solo',
      nom: '-',
    });
  });
});
