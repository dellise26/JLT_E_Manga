import { Injectable, Logger } from '@nestjs/common';
import { createTransport } from 'nodemailer';
import { ConfigKey, configManager } from '@common/config';
import { Utilisateur } from '../security/model';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly user = configManager.getValue(ConfigKey.MAIL_USER, false);
  private readonly transporter = createTransport({
    host: configManager.getValue(ConfigKey.MAIL_HOST, false),
    port: Number(configManager.getValue(ConfigKey.MAIL_PORT, false)),
    auth: { user: this.user, pass: configManager.getValue(ConfigKey.MAIL_PASSWORD, false) },
  });

  async sendBienvenue(utilisateur: Utilisateur): Promise<void> {
    await this.send(
      utilisateur.email,
      'Bienvenue chez JLT Manga',
      `Bonjour ${utilisateur.prenom},\n\nTon compte JLT Manga a bien été créé.\n\nÀ bientôt,\nJLT Manga`,
    );
  }

  private async send(to: string, subject: string, text: string): Promise<void> {
    if (!this.user) {
      return;
    }
    try {
      await this.transporter.sendMail({ from: { name: 'JLT Manga', address: this.user }, to, subject, text });
    } catch (e) {
      this.logger.warn(`Échec de l'envoi de l'e-mail : ${(e as Error).message}`);
    }
  }
}
