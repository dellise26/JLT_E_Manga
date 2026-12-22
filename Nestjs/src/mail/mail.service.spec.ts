const sendMail = jest.fn();
jest.mock('nodemailer', () => ({ createTransport: () => ({ sendMail }) }));

import { configManager } from '@common/config';
import { MailService } from './mail.service';

describe('MailService', () => {
  const utilisateur: any = { email: 'alice@gmail.com', prenom: 'Alice' };
  const create = (user: string) => {
    jest.spyOn(configManager, 'getValue').mockReturnValue(user);
    return new MailService();
  };

  beforeEach(() => sendMail.mockReset());

  it('envoie un e-mail de bienvenue', async () => {
    await create('jlt@gmail.com').sendBienvenue(utilisateur);
    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({ to: 'alice@gmail.com', subject: 'Bienvenue chez JLT Manga' }));
  });

  it('ne bloque pas si l’envoi échoue', async () => {
    sendMail.mockRejectedValue(new Error('smtp'));
    await expect(create('jlt@gmail.com').sendBienvenue(utilisateur)).resolves.toBeUndefined();
  });

  it('n’envoie rien sans configuration', async () => {
    await create('').sendBienvenue(utilisateur);
    expect(sendMail).not.toHaveBeenCalled();
  });
});
