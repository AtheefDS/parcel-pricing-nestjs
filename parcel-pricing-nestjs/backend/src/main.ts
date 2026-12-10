import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/all-exceptions.filter';
import { buildValidationPipe } from './common/validation';

// The API tests share this setup so they use the same rules as the running server.
export function configureApp(app: NestExpressApplication) {
  // The browser needs CORS permission when Vite and NestJS use different ports.
  app.enableCors({
    origin: [/^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: '*',
  });

  app.useGlobalPipes(buildValidationPipe());
  app.useGlobalFilters(new AllExceptionsFilter());
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  configureApp(app);

  const port = Number(process.env.PORT) || 8080;
  await app.listen(port);
  console.log(`Parcel Pricing API running on http://localhost:${port}`);
}

// Importing configureApp in a test should leave the server stopped.
if (require.main === module) {
  bootstrap();
}
