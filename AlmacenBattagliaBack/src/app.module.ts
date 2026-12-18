import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { RouterController } from "./router.controller";
import { RouterService } from "./router.service";
import { ArcaRouterModule } from "./arca/arca.router";
import { BackupModule } from "./backup/backup.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ArcaRouterModule,
    BackupModule,
  ],
  controllers: [AppController, RouterController],
  providers: [AppService, RouterService],
})
export class AppModule {}
