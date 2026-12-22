import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SecurityService } from './service/security.service';
import { ThrottlerGuard } from '@nestjs/throttler';
import {
  GoogleSignInDto,
  RefreshTokenDto,
  SignInDto,
  SignUpDto,
  UpdateAddressDto,
  UpdatePasswordDto,
} from './model';
import { Public } from '@common/config';
import { User } from '@common/config';
import { Utilisateur, UtilisateurRole } from './model';

@ApiBearerAuth('access-token')
@ApiTags('Account')
@Controller('account')
export class SecurityController {
  constructor(private readonly service: SecurityService) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('signin')
  public signIn(@Body() payload: SignInDto) {
    return this.service.signIn(payload, false);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('admin-signin')
  public adminSignIn(@Body() payload: SignInDto) {
    return this.service.signIn(payload, true);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('signup')
  public signUp(@Body() payload: SignUpDto) {
    return this.service.signup(payload);
  }

  @Public()
  @Get('google/config')
  public googleConfig() {
    return { clientId: this.service.getGoogleClientId() };
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('google')
  public googleSignIn(@Body() payload: GoogleSignInDto) {
    return this.service.signInWithGoogle(payload);
  }

  @Public()
  @Post('refresh')
  public refresh(@Body() payload: RefreshTokenDto) {
    return this.service.refresh(payload);
  }

  @Get('me')
  public me(@User() user: Utilisateur) {
    return this.toPublicProfile(user);
  }

  @Put('address')
  public async updateAddress(
    @User() user: Utilisateur,
    @Body() payload: UpdateAddressDto,
  ) {
    const updated = await this.service.updateAddress(user, payload);
    return this.toPublicProfile(updated);
  }

  @Put('password')
  public updatePassword(
    @User() user: Utilisateur,
    @Body() payload: UpdatePasswordDto,
  ) {
    return this.service.updatePassword(user, payload);
  }

  private toPublicProfile(user: Utilisateur) {
    const {
      id_utilisateur,
      nom,
      prenom,
      email,
      role,
      adresse,
      code_postal,
      ville,
      actif,
      date_inscription,
    } = user;
    return {
      id_utilisateur,
      nom,
      prenom,
      email,
      role,
      adresse,
      code_postal,
      ville,
      actif,
      date_inscription,
      hasPassword: !!user.mot_de_passe_hash,
      hasGoogleAccount: !!user.google_id,
    };
  }

  @Post('logout')
  public logout(@User() user: Utilisateur) {
    return this.service.logout(user);
  }

  @Delete('delete/:id')
  public delete(@Param('id') id: string, @User() user: Utilisateur) {
    if (user.id_utilisateur !== id && user.role !== UtilisateurRole.ADMINISTRATEUR) {
      throw new ForbiddenException();
    }

    return this.service.delete(id);
  }
}