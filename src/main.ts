
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { UsersSeed } from './users/users.seed';
import appConfig from './config/app.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  //const seed = app.get(UsersSeed);
  //await seed.run();   // 🔥 runs once on start

  app.use(cookieParser()); // Apply the middleware
  // Enable CORS with default settings (allowing all origins)
  //app.enableCors();
  app.enableCors({
    //origin: ['http://localhost:3000', 'https://your-frontend-domain.com'], // Replace with your actual frontend origins
    origin: [appConfig().clientUrl],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true, // Set to true if you are sending credentials (cookies, auth headers)
  });

  //app.enableCors(options);
  await app.listen(appConfig().port);
}
bootstrap();