"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArcaController = void 0;
const common_1 = require("@nestjs/common");
const arca_service_1 = require("./arca.service");
let ArcaController = class ArcaController {
    constructor(arcaService) {
        this.arcaService = arcaService;
    }
    async ultimoComprobante(ptoVta, cbteTipo) {
        const pv = ptoVta ? Number(ptoVta) : Number(process.env.ARCA_PTO_VTA || 6);
        const tipo = cbteTipo
            ? Number(cbteTipo)
            : Number(process.env.ARCA_TIPO_CBTE || 6);
        const nro = await this.arcaService.obtenerUltimoComprobante(pv, tipo);
        return {
            ok: true,
            env: process.env.ARCA_ENV || "homo",
            ptoVta: pv,
            cbteTipo: tipo,
            ultimoComprobante: nro,
        };
    }
    async facturar(body) {
        const resultado = await this.arcaService.emitirComprobante(body);
        return {
            ...resultado,
            ok: resultado?.ok ?? true,
        };
    }
};
exports.ArcaController = ArcaController;
__decorate([
    (0, common_1.Get)("ultimo-comprobante"),
    __param(0, (0, common_1.Query)("ptoVta")),
    __param(1, (0, common_1.Query)("cbteTipo")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ArcaController.prototype, "ultimoComprobante", null);
__decorate([
    (0, common_1.Post)("facturar"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ArcaController.prototype, "facturar", null);
exports.ArcaController = ArcaController = __decorate([
    (0, common_1.Controller)("arca"),
    __metadata("design:paramtypes", [arca_service_1.ArcaService])
], ArcaController);
