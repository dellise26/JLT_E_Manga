import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { User } from '@common/config';
import { Utilisateur } from '../security/model';
import { PanierService } from './panier.service';
import { PanierAjoutPayload, PanierDto } from './model';

@ApiBearerAuth('access-token')
@ApiTags('Panier')
@Controller('panier')
export class PanierController {
  constructor(private readonly service: PanierService) {}

  @Get('detail')
  detail(@User() user: Utilisateur): Promise<PanierDto> {
    return this.service.detail(user);
  }

  @Post('create')
  create(@User() user: Utilisateur, @Body() payload: PanierAjoutPayload): Promise<PanierDto> {
    return this.service.create(user, payload);
  }

  @Put('update')
  update(@User() user: Utilisateur, @Body() payload: PanierAjoutPayload): Promise<PanierDto> {
    return this.service.update(user, payload);
  }

  @Delete('delete/:id')
  delete(@User() user: Utilisateur, @Param('id', ParseUUIDPipe) id: string): Promise<PanierDto> {
    return this.service.delete(user, id);
  }

  @Post('valider')
  valider(@User() user: Utilisateur): Promise<void> {
    return this.service.valider(user);
  }
}
