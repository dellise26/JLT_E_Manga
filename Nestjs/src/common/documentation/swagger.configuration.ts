import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

class SwaggerConfiguration {
  constructor() {}

  config(app: INestApplication<any>) {
    const config = new DocumentBuilder()
      .setTitle('API JLT E-Manga')
      .setDescription('API de la boutique Junior – Le Terrible')
      .setVersion('1.0')
      .addBearerAuth(
        {
          description: `Jeton de connexion JLT`,
          name: 'Authorization',
          bearerFormat: 'Bearer',
          scheme: 'Bearer',
          type: 'http',
          in: 'Header',
        },
        'access-token',
      )
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document, { useGlobalPrefix: true });
  }
}

const swaggerConfiguration = new SwaggerConfiguration();
export { swaggerConfiguration };
