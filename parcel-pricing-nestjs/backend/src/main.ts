// This file sets up the NestJS server and opens a port so the frontend can call it.
import 'reflect-metadata';
// Use NestFactory to create the server.
import { NestFactory } from '@nestjs/core';
// Describe the server as a NestJS app that uses Express.
import { NestExpressApplication } from '@nestjs/platform-express';
// Start from the root module so NestJS loads the parcel feature.
import { AppModule } from './app.module';
// Use the shared filter to send errors in a consistent JSON format.
import { AllExceptionsFilter } from './common/all-exceptions.filter';
// Use the shared checks to reject invalid parcel requests.
import { buildValidationPipe } from './common/validation';

// The API tests share this setup so they use the same rules as the running server.
export function configureApp(app: NestExpressApplication) {
  // The browser needs CORS permission when Vite and NestJS use different ports.
  app.enableCors({
    // Allow the frontend to call the API from local development ports.
    origin: [/^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/],
    // List the HTTP methods that the browser may use across origins.
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    // Allow request headers such as Content-Type on local frontend requests.
    allowedHeaders: '*',
  });

  // Check incoming data on every route that declares validation rules.
  app.useGlobalPipes(buildValidationPipe());
  // Give all routes the same way to report errors.
  app.useGlobalFilters(new AllExceptionsFilter());
}

async function bootstrap() {
  // Create the server with the root module.
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Apply the shared server settings before accepting requests.
  configureApp(app);

  // Use the configured port, or 8080 when no port is set.
  const port = Number(process.env.PORT) || 8080;
  // Start accepting HTTP requests on the selected port.
  await app.listen(port);
  // Print the local server address so a developer can find it.
  console.log(`Parcel Pricing API running on http://localhost:${port}`);
}

// Importing configureApp in a test should leave the server stopped.
if (require.main === module) {
  bootstrap();
}
