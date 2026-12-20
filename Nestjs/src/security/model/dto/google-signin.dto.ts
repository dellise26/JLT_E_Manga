import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class GoogleSignInDto {
  @ApiProperty({
    description:
      'Jeton d’identité (ID token) renvoyé par Google Identity Services.',
  })
  @IsString()
  @IsNotEmpty()
  credential: string;
}
