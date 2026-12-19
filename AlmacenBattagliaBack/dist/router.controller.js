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
exports.RouterController = void 0;
const common_1 = require("@nestjs/common");
const router_service_1 = require("./router.service");
let RouterController = class RouterController {
    constructor(routerService) {
        this.routerService = routerService;
    }
    // --- MERCADERIA ---
    async createMercaderia(body) {
        return this.routerService.createMercaderia(body);
    }
    async findAllMercaderia(nombreLike, nombreNe) {
        return this.routerService.findAllMercaderia({
            Nombre_like: nombreLike,
            Nombre_ne: nombreNe,
        });
    }
    async getMercaderiaByCodigo(codigo) {
        return this.routerService.findMercaderiaByCodigo(codigo);
    }
    async updateMercaderia(id, body) {
        return this.routerService.updateMercaderia(id, body);
    }
    async removeMercaderia(id) {
        return this.routerService.removeMercaderia(id);
    }
    // --- CLIENTES ---
    async createCliente(body) {
        return this.routerService.createCliente(body);
    }
    async findAllClientes() {
        return this.routerService.findAllClientes();
    }
    async findClienteOne(id) {
        return this.routerService.findClienteOne(+id);
    }
    async updateCliente(id, body) {
        return this.routerService.updateCliente(+id, body);
    }
    async removeCliente(id) {
        return this.routerService.removeCliente(+id);
    }
    // --- CLIENTE_MERCADERIA ---
    async createClienteMercaderia(body) {
        return this.routerService.createClienteMercaderia(body);
    }
    findAllClienteMercaderia() {
        return this.routerService.findAllClienteMercaderia();
    }
    async getMercaderiasPorClienteID(clienteID) {
        return this.routerService.getMercaderiasPorClienteID(+clienteID);
    }
    async getIdsClienteMercaderia(clienteID) {
        return this.routerService.getIdsClienteMercaderiaPorClienteID(+clienteID);
    }
    async getIdsClienteMercaderiaPorClienteIDyCodigo(clienteID, codigo) {
        return this.routerService.getIdsClienteMercaderiaPorClienteIDyCodigo(+clienteID, codigo);
    }
    async getRegistrosPorClienteIDyCodigo(clienteID, codigo) {
        return this.routerService.getRegistrosPorClienteIDyCodigo(+clienteID, codigo);
    }
    async eliminarTodosPorCliente(clienteID) {
        await this.routerService.removeAllByClienteID(+clienteID);
        return { message: "Todos los registros del cliente fueron eliminados" };
    }
    async removeByClienteIDAndCodigo(clienteID, codigo) {
        await this.routerService.removeByClienteIDAndCodigo(+clienteID, codigo);
    }
    async removeClienteMercaderia(id) {
        return this.routerService.removeClienteMercaderia(+id);
    }
    async contarPorCliente(clienteID) {
        const count = await this.routerService.contarRegistrosPorClienteID(+clienteID);
        return { count };
    }
    // --- CLIENTE_AJUSTES ---
    async getAjustesPendientesCliente(clienteID) {
        return this.routerService.getAjustesPendientesCliente(+clienteID);
    }
    async createClienteAjuste(body) {
        return this.routerService.createClienteAjuste(body);
    }
    async aplicarTodosAjustesClientePut(clienteID) {
        return this.routerService.aplicarTodosAjustesCliente(+clienteID);
    }
    async aplicarTodosAjustesClientePatch(clienteID) {
        return this.routerService.aplicarTodosAjustesCliente(+clienteID);
    }
    // --- CAJA ---
    async createCaja(body) {
        return this.routerService.createCaja(body);
    }
    async findAllCaja() {
        return this.routerService.findAllCaja();
    }
    async getCajaById(id) {
        return this.routerService.findCajaOne(+id);
    }
    async getCajaByFecha(fecha) {
        return this.routerService.findCajaByFecha(fecha);
    }
    async actualizarEfectivo(fecha, body) {
        return this.routerService.actualizarEfectivo(fecha, body.monto);
    }
    async actualizarFiado(fecha, body) {
        return this.routerService.actualizarFiado(fecha, body.monto);
    }
    async actualizarCuentaDni(fecha, body) {
        return this.routerService.actualizarCuentaDni(fecha, body.monto);
    }
    async removeCaja(id) {
        return this.routerService.removeCaja(+id);
    }
    // --- ARCA ---
    async facturar(body) {
        return this.routerService.facturarVenta(body);
    }
    aplicarAjusteCliente(id) {
        return this.routerService.aplicarAjusteCliente(Number(id));
    }
};
exports.RouterController = RouterController;
__decorate([
    (0, common_1.Post)("mercaderia"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "createMercaderia", null);
__decorate([
    (0, common_1.Get)("mercaderia"),
    __param(0, (0, common_1.Query)("Nombre_like")),
    __param(1, (0, common_1.Query)("Nombre_ne")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "findAllMercaderia", null);
__decorate([
    (0, common_1.Get)("mercaderia/codigo/:codigo"),
    __param(0, (0, common_1.Param)("codigo")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "getMercaderiaByCodigo", null);
__decorate([
    (0, common_1.Put)("mercaderia/:id"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "updateMercaderia", null);
__decorate([
    (0, common_1.Delete)("mercaderia/:id"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "removeMercaderia", null);
__decorate([
    (0, common_1.Post)("clientes"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "createCliente", null);
__decorate([
    (0, common_1.Get)("clientes"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "findAllClientes", null);
__decorate([
    (0, common_1.Get)("clientes/:id"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "findClienteOne", null);
__decorate([
    (0, common_1.Put)("clientes/:id"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "updateCliente", null);
__decorate([
    (0, common_1.Delete)("clientes/:id"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "removeCliente", null);
__decorate([
    (0, common_1.Post)("cliente_mercaderia"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "createClienteMercaderia", null);
__decorate([
    (0, common_1.Get)("cliente_mercaderia"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], RouterController.prototype, "findAllClienteMercaderia", null);
__decorate([
    (0, common_1.Get)("cliente_mercaderia/mercaderias/:ClienteID"),
    __param(0, (0, common_1.Param)("ClienteID")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "getMercaderiasPorClienteID", null);
__decorate([
    (0, common_1.Get)("cliente_mercaderia/:clienteID/ids"),
    __param(0, (0, common_1.Param)("clienteID")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "getIdsClienteMercaderia", null);
__decorate([
    (0, common_1.Get)("cliente_mercaderia/:clienteID/mercaderias/:codigo/ids"),
    __param(0, (0, common_1.Param)("clienteID")),
    __param(1, (0, common_1.Param)("codigo")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "getIdsClienteMercaderiaPorClienteIDyCodigo", null);
__decorate([
    (0, common_1.Get)("cliente_mercaderia/:clienteID/mercaderias/:codigo/detalles"),
    __param(0, (0, common_1.Param)("clienteID")),
    __param(1, (0, common_1.Param)("codigo")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "getRegistrosPorClienteIDyCodigo", null);
__decorate([
    (0, common_1.Delete)("cliente_mercaderia/eliminar/:clienteID"),
    __param(0, (0, common_1.Param)("clienteID")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "eliminarTodosPorCliente", null);
__decorate([
    (0, common_1.Delete)("cliente_mercaderia/:clienteID/mercaderias/:codigo"),
    __param(0, (0, common_1.Param)("clienteID")),
    __param(1, (0, common_1.Param)("codigo")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "removeByClienteIDAndCodigo", null);
__decorate([
    (0, common_1.Delete)("cliente_mercaderia/:id"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "removeClienteMercaderia", null);
__decorate([
    (0, common_1.Get)("cliente_mercaderia/count/:clienteID"),
    __param(0, (0, common_1.Param)("clienteID")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "contarPorCliente", null);
__decorate([
    (0, common_1.Get)("cliente_ajustes/:clienteID/pendiente"),
    __param(0, (0, common_1.Param)("clienteID")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "getAjustesPendientesCliente", null);
__decorate([
    (0, common_1.Post)("cliente_ajustes"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "createClienteAjuste", null);
__decorate([
    (0, common_1.Put)("cliente_ajustes/:clienteID/aplicar-todos"),
    __param(0, (0, common_1.Param)("clienteID")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "aplicarTodosAjustesClientePut", null);
__decorate([
    (0, common_1.Patch)("cliente_ajustes/:clienteID/aplicar-todos"),
    __param(0, (0, common_1.Param)("clienteID")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "aplicarTodosAjustesClientePatch", null);
__decorate([
    (0, common_1.Post)("caja"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "createCaja", null);
__decorate([
    (0, common_1.Get)("caja"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "findAllCaja", null);
__decorate([
    (0, common_1.Get)("caja/id/:id"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "getCajaById", null);
__decorate([
    (0, common_1.Get)("caja/fecha/:fecha"),
    __param(0, (0, common_1.Param)("fecha")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "getCajaByFecha", null);
__decorate([
    (0, common_1.Put)("caja/actualizar/efectivo/:fecha"),
    __param(0, (0, common_1.Param)("fecha")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "actualizarEfectivo", null);
__decorate([
    (0, common_1.Put)("caja/actualizar/fiado/:fecha"),
    __param(0, (0, common_1.Param)("fecha")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "actualizarFiado", null);
__decorate([
    (0, common_1.Put)("caja/actualizar/cuentaDni/:fecha"),
    __param(0, (0, common_1.Param)("fecha")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "actualizarCuentaDni", null);
__decorate([
    (0, common_1.Delete)("caja/:id"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "removeCaja", null);
__decorate([
    (0, common_1.Post)("arca/facturar"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RouterController.prototype, "facturar", null);
__decorate([
    (0, common_1.Patch)("cliente_ajustes/:id/aplicar"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RouterController.prototype, "aplicarAjusteCliente", null);
exports.RouterController = RouterController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [router_service_1.RouterService])
], RouterController);
