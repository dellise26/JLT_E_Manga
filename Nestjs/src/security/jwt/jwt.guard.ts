import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';
import { isNil } from 'lodash';
import { IS_PUBLIC_KEY } from '@common/config';
import { SecurityService } from '../service/security.service';
import { Utilisateur } from '../model';
import {
  NoTokenFoundedException,
  TokenExpiredException,
} from '../security.exception';

@Injectable()
export class JwtGuard implements CanActivate {
  private readonly logger = new Logger(JwtGuard.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly securityService: SecurityService,
    private reflector: Reflector,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    return isPublic
      ? true
      : this.validateToken(context.switchToHttp().getRequest());
  }

  private validateToken(request: any): Observable<boolean> {
    if (!isNil(request.headers['authorization'])) {
      try {
        const id = this.jwtService.verify(
          request.headers['authorization'].replace('Bearer ', ''),
        ).sub;
        return from(this.securityService.detail(id)).pipe(
          map((user: Utilisateur) => {
            request.user = user;
            return true;
          }),
        );
      } catch (e) {
        this.logger.log(e.message);
        throw new TokenExpiredException();
      }
    }
    throw new NoTokenFoundedException();
  }
}