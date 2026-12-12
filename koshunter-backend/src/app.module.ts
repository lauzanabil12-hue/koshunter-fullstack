import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { KosModule } from './kos/kos.module';
import { AuthModule } from './auth/auth.module';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60000, 
        limit: 5,   
      },
    ]),
    PrismaModule,
    KosModule,
    AuthModule,
    AiModule,
  ],
})
export class AppModule {}