import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SecurityService } from './service/security.service';
import { RefreshTokenPayload, SignInPayload, SignupPayload } from './model';
import { Public } from '@common/config';
import { User } from '@common/config';
import { Credential } from './model';

@ApiBearerAuth('access-token')
@ApiTags('Account')
@Controller('account')
export class SecurityController {
  constructor(private readonly service: SecurityService) {}

  @Public()
  @Post('signin')
  public signIn(@Body() payload: SignInPayload) {
    return this.service.signIn(payload, false);
  }

  @Public()
  @Post('admin-signin')
  public adminSignIn(@Body() payload: SignInPayload) {
    return this.service.signIn(payload, true);
  }

  @Public()
  @Post('signup')
  public signUp(@Body() payload: SignupPayload) {
    return this.service.signup(payload);
  }

  @Public()
  @Post('refresh')
  public refresh(@Body() payload: RefreshTokenPayload) {
    return this.service.refresh(payload);
  }

  @Get('me')
  public me(@User() user: Credential) {
    const { credential_id, username, mail, isAdmin, active, created, updated } = user;
    return { credential_id, username, mail, isAdmin, active, created, updated };
  }

  @Post('logout')
  public logout(@User() user: Credential) {
    return this.service.logout(user);
  }

  @Delete('delete/:id')
  public delete(@Param('id') id: string, @User() user: Credential) {
    if (user.credential_id !== id && !user.isAdmin) {
      throw new ForbiddenException();
    }

    return this.service.delete(id);
  }
}