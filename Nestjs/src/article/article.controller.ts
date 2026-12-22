import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '@common/config';
import { ArticleService } from './article.service';
import { ArticleCatalogueDto, ArticleFilterPayload, Categorie } from './model';

@ApiTags('Article')
@Controller('article')
export class ArticleController {
  constructor(private readonly service: ArticleService) {}

  @Public()
  @Get('list')
  getAll(@Query() filter: ArticleFilterPayload): Promise<ArticleCatalogueDto[]> {
    return this.service.getAll(filter);
  }

  @Public()
  @Get('detail/:id')
  detail(@Param('id', ParseUUIDPipe) id: string): Promise<ArticleCatalogueDto> {
    return this.service.detail(id);
  }

  @Public()
  @Get('categorie/list')
  getCategories(): Promise<Categorie[]> {
    return this.service.getCategories();
  }
}
