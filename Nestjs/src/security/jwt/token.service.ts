import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { configManager } from '@common/config';
import { ConfigKey } from '@common/config/enum';
import { RefreshTokenDto, Token, Utilisateur } from '../model';
import { TokenExpiredException, TokenGenerationException } from '../security.exception';

type SessionTokens = Pick<Token, 'token' | 'refreshToken'>;

@Injectable()
export class TokenService {
    private readonly logger = new Logger(TokenService.name);

    constructor(@InjectRepository(Token) private readonly repository: Repository<Token>,
        private jwtService: JwtService) { }

    async getTokens(utilisateur: Utilisateur): Promise<SessionTokens> {
        try {
            await this.deleteFor(utilisateur);
            const payload = { sub: utilisateur.id_utilisateur };
            const token = await this.jwtService.signAsync(payload, {
                secret: configManager.getValue(ConfigKey.JWT_TOKEN_SECRET),
                expiresIn: configManager.getValue(ConfigKey.JWT_TOKEN_EXPIRE_IN) as any
            });
            const refreshToken = await this.jwtService.signAsync(payload, {
                secret: configManager.getValue(ConfigKey.JWT_REFRESH_TOKEN_SECRET),
                expiresIn: configManager.getValue(ConfigKey.JWT_REFRESH_TOKEN_EXPIRE_IN) as any
            });
            await this.repository.save(this.repository.create({ token, refreshToken, utilisateur }));
            return { token, refreshToken };
        } catch (e) {
            this.logger.error(e.message);
            throw new TokenGenerationException();
        }
    }

    async deleteFor(utilisateur: Utilisateur): Promise<void> {
        await this.repository.delete({ utilisateur: { id_utilisateur: utilisateur.id_utilisateur } });
    }

    async refresh(payload: RefreshTokenDto): Promise<SessionTokens> {
        let stored: Token | null;
        try {
            const id = this.jwtService.verify(payload.refresh, {
                secret: configManager.getValue(ConfigKey.JWT_REFRESH_TOKEN_SECRET)
            }).sub;
            // Le refresh token doit être celui de la session en cours (invalidé par logout)
            stored = await this.repository.findOne({
                where: { refreshToken: payload.refresh, utilisateur: { id_utilisateur: id } },
            });
        } catch (e) {
            this.logger.error(e.message);
            throw new TokenExpiredException();
        }
        if (!stored || !stored.utilisateur?.actif) {
            throw new TokenExpiredException();
        }
        return this.getTokens(stored.utilisateur);
    }
}
