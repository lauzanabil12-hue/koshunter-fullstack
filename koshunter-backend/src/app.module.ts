import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { KosModule } from './kos/kos.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 60 detik
        limit: 5,   // maksimal 5 percobaan
      },
    ]),
    PrismaModule,
    KosModule,
    AuthModule,
  ],
})
export class AppModule {}