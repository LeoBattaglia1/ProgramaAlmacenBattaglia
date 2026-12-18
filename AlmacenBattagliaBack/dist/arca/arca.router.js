"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArcaRouterModule = exports.ARCA_ROUTES = exports.ArcaFeatureModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const arca_controller_1 = require("./arca.controller");
const arca_service_1 = require("./arca.service");
let ArcaFeatureModule = class ArcaFeatureModule {
};
exports.ArcaFeatureModule = ArcaFeatureModule;
exports.ArcaFeatureModule = ArcaFeatureModule = __decorate([
    (0, common_1.Module)({
        controllers: [arca_controller_1.ArcaController],
        providers: [arca_service_1.ArcaService],
        exports: [arca_service_1.ArcaService],
    })
], ArcaFeatureModule);
exports.ARCA_ROUTES = [
    {
        path: "api",
        module: ArcaFeatureModule,
    },
];
let ArcaRouterModule = class ArcaRouterModule {
};
exports.ArcaRouterModule = ArcaRouterModule;
exports.ArcaRouterModule = ArcaRouterModule = __decorate([
    (0, common_1.Module)({
        imports: [ArcaFeatureModule, core_1.RouterModule.register(exports.ARCA_ROUTES)],
        exports: [ArcaFeatureModule],
    })
], ArcaRouterModule);
