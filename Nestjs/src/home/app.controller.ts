import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/config/metadata/public.metadata';

@ApiTags('État du service')
@Controller('health')
export class AppController {
  @Public()
  @ApiOperation({ summary: "Vérifier que l’API répond" })
  @Get()
  getHealth(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
