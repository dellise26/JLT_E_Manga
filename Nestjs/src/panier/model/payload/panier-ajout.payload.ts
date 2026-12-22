import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsUUID, Max, Min } from 'class-validator';

export class PanierAjoutPayload {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  idArticle: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(99)
  quantite: number;
}
