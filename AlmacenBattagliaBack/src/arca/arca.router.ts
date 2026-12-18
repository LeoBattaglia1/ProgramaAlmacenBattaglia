import { Module } from "@nestjs/common";
import { RouterModule, Routes } from "@nestjs/core";
import { ArcaController } from "./arca.controller";
import { ArcaService } from "./arca.service";

@Module({
  controllers: [ArcaController],
  providers: [ArcaService],
  exports: [ArcaService],
})
export class ArcaFeatureModule {}

export const ARCA_ROUTES: Routes = [
  {
    path: "api",
    module: ArcaFeatureModule,
  },
];

@Module({
  imports: [ArcaFeatureModule, RouterModule.register(ARCA_ROUTES)],
  exports: [ArcaFeatureModule],
})
export class ArcaRouterModule {}
