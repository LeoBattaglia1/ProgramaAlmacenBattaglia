"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RouterService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mysql = __importStar(require("mysql2/promise"));
let RouterService = class RouterService {
    constructor(configService) {
        this.configService = configService;
        this.MODO_PRUEBA_SIN_ARCA = true;
    }
    async getConnection() {
        return mysql.createConnection({
            host: this.configService.get("DB_HOST") || "localhost",
            port: Number(this.configService.get("DB_PORT") || 3306),
            user: this.configService.get("DB_USER") || "root",
            password: this.configService.get("DB_PASSWORD") || "Ayacucho10",
            database: this.configService.get("DB_NAME") || "cobrodigital",
        });
    }
    obtenerFechaHoy() {
        const ahora = new Date();
        const y = ahora.getFullYear();
        const m = String(ahora.getMonth() + 1).padStart(2, "0");
        const d = String(ahora.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }
    normalizarFecha(fecha) {
        if (fecha instanceof Date) {
            return fecha.toISOString().split("T")[0];
        }
        return String(fecha).split("T")[0];
    }
    // ==================== MERCADERIA ====================
    async createMercaderia(body) {
        const conn = await this.getConnection();
        try {
            const [existing] = await conn.query("SELECT codigo FROM mercaderia WHERE codigo = ? LIMIT 1", [body.codigo]);
            if (existing.length > 0) {
                throw new common_1.ConflictException(`Ya existe una mercadería con el código ${body.codigo}`);
            }
            await conn.query("INSERT INTO mercaderia (codigo, Nombre, Precio) VALUES (?, ?, ?)", [body.codigo, body.Nombre, body.Precio]);
            return { codigo: body.codigo, Nombre: body.Nombre, Precio: body.Precio };
        }
        finally {
            await conn.end();
        }
    }
    async findAllMercaderia(filtros) {
        const conn = await this.getConnection();
        try {
            let sql = "SELECT codigo, Nombre, Precio FROM mercaderia WHERE 1=1";
            const params = [];
            if (filtros?.Nombre_like) {
                sql += " AND Nombre LIKE ?";
                params.push(`%${filtros.Nombre_like}%`);
            }
            if (filtros?.Nombre_ne) {
                const excluidos = Array.isArray(filtros.Nombre_ne)
                    ? filtros.Nombre_ne
                    : [filtros.Nombre_ne];
                for (const exc of excluidos) {
                    sql += " AND Nombre <> ?";
                    params.push(exc);
                }
            }
            const [rows] = await conn.query(sql, params);
            return rows;
        }
        finally {
            await conn.end();
        }
    }
    async findMercaderiaByCodigo(codigo) {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query("SELECT codigo, Nombre, Precio FROM mercaderia WHERE codigo = ? LIMIT 1", [codigo]);
            if (!rows || rows.length === 0) {
                throw new common_1.NotFoundException(`Mercadería con código ${codigo} no encontrada`);
            }
            return rows[0];
        }
        finally {
            await conn.end();
        }
    }
    async updateMercaderia(id, body) {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query("SELECT codigo, Nombre, Precio FROM mercaderia WHERE codigo = ? LIMIT 1", [id]);
            if (!rows || rows.length === 0) {
                throw new common_1.NotFoundException(`mercaderia con ID ${id} no encontrado`);
            }
            const actual = rows[0];
            const nuevoCodigo = body.codigo ?? actual.codigo;
            const nuevoNombre = body.Nombre ?? actual.Nombre;
            const nuevoPrecio = body.Precio ?? actual.Precio;
            await conn.query("UPDATE mercaderia SET codigo = ?, Nombre = ?, Precio = ? WHERE codigo = ?", [nuevoCodigo, nuevoNombre, nuevoPrecio, id]);
            return {
                codigo: nuevoCodigo,
                Nombre: nuevoNombre,
                Precio: nuevoPrecio,
            };
        }
        finally {
            await conn.end();
        }
    }
    async removeMercaderia(id) {
        const conn = await this.getConnection();
        try {
            const [res] = await conn.query("DELETE FROM mercaderia WHERE codigo = ?", [id]);
            if (!res.affectedRows) {
                throw new common_1.NotFoundException(`mercaderia con ID ${id} no encontrado`);
            }
            return true;
        }
        finally {
            await conn.end();
        }
    }
    // ==================== CLIENTES ====================
    async createCliente(body) {
        const conn = await this.getConnection();
        try {
            const [existing] = await conn.query("SELECT ClienteID FROM clientes WHERE Nombre = ? LIMIT 1", [body.Nombre]);
            if (existing.length > 0) {
                throw new common_1.ConflictException(`Ya existe un cliente con el nombre ${body.Nombre}`);
            }
            const [res] = await conn.query("INSERT INTO clientes (Nombre) VALUES (?)", [body.Nombre]);
            return { ClienteID: res.insertId, Nombre: body.Nombre };
        }
        finally {
            await conn.end();
        }
    }
    async findAllClientes() {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query("SELECT * FROM clientes");
            return rows;
        }
        finally {
            await conn.end();
        }
    }
    async findClienteOne(id) {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query("SELECT * FROM clientes WHERE ClienteID = ? LIMIT 1", [id]);
            if (!rows || rows.length === 0) {
                throw new common_1.NotFoundException(`Cliente con ID ${id} no encontrado`);
            }
            return rows[0];
        }
        finally {
            await conn.end();
        }
    }
    async updateCliente(id, body) {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query("SELECT * FROM clientes WHERE ClienteID = ? LIMIT 1", [id]);
            if (!rows || rows.length === 0) {
                throw new common_1.NotFoundException(`Cliente con ID ${id} no encontrado`);
            }
            const nombre = body.Nombre ?? rows[0].Nombre;
            await conn.query("UPDATE clientes SET Nombre = ? WHERE ClienteID = ?", [
                nombre,
                id,
            ]);
            const [updated] = await conn.query("SELECT * FROM clientes WHERE ClienteID = ? LIMIT 1", [id]);
            return updated[0];
        }
        finally {
            await conn.end();
        }
    }
    async removeCliente(id) {
        const conn = await this.getConnection();
        try {
            const [res] = await conn.query("DELETE FROM clientes WHERE ClienteID = ?", [id]);
            if (!res.affectedRows) {
                throw new common_1.NotFoundException(`Cliente con ID ${id} no encontrado`);
            }
            return true;
        }
        finally {
            await conn.end();
        }
    }
    // ==================== CLIENTE_MERCADERIA ====================
    async createClienteMercaderia(clienteID, codigo, _cantidad, fecha) {
        const conn = await this.getConnection();
        try {
            const fechaStr = this.normalizarFecha(fecha || this.obtenerFechaHoy());
            const [res] = await conn.query("INSERT INTO cliente_mercaderia (ClienteID, codigo, fecha) VALUES (?, ?, ?)", [clienteID, codigo, fechaStr]);
            return {
                id: res.insertId,
                ClienteID: clienteID,
                codigo,
                fecha: fechaStr,
            };
        }
        finally {
            await conn.end();
        }
    }
    async getMercaderiasPorClienteID(clienteID) {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query(`SELECT
          COALESCE(m.Nombre, 'Sin nombre') AS Nombre,
          COALESCE(m.Precio, 0) AS precio,
          cm.fecha AS fecha,
          1 AS cantidad,
          COALESCE(m.codigo, cm.codigo, '') AS codigo
         FROM cliente_mercaderia cm
         LEFT JOIN mercaderia m ON m.codigo = cm.codigo
         WHERE cm.ClienteID = ?`, [clienteID]);
            return rows;
        }
        finally {
            await conn.end();
        }
    }
    async getRegistrosPorClienteIDyCodigo(clienteID, codigo) {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query("SELECT id FROM cliente_mercaderia WHERE ClienteID = ? AND codigo = ?", [clienteID, codigo]);
            return rows.map((r) => ({
                id: Number(r.id),
                cantidad: 1,
            }));
        }
        finally {
            await conn.end();
        }
    }
    async findAllClienteMercaderia() {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query("SELECT * FROM cliente_mercaderia");
            return rows;
        }
        finally {
            await conn.end();
        }
    }
    async getIdsClienteMercaderiaPorClienteID(clienteID) {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query("SELECT id FROM cliente_mercaderia WHERE ClienteID = ?", [clienteID]);
            return rows.map((r) => Number(r.id));
        }
        finally {
            await conn.end();
        }
    }
    async getIdsClienteMercaderiaPorClienteIDyCodigo(clienteID, codigo) {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query("SELECT id FROM cliente_mercaderia WHERE ClienteID = ? AND codigo = ?", [clienteID, codigo]);
            return rows.map((r) => Number(r.id));
        }
        finally {
            await conn.end();
        }
    }
    async contarRegistrosPorClienteID(clienteID) {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query("SELECT COUNT(*) AS total FROM cliente_mercaderia WHERE ClienteID = ?", [clienteID]);
            return Number(rows?.[0]?.total || 0);
        }
        finally {
            await conn.end();
        }
    }
    async removeClienteMercaderia(id) {
        const conn = await this.getConnection();
        try {
            const [res] = await conn.query("DELETE FROM cliente_mercaderia WHERE id = ?", [id]);
            if (!res.affectedRows) {
                throw new common_1.NotFoundException(`Relación Cliente-Mercaderia con ID ${id} no encontrada`);
            }
            return true;
        }
        finally {
            await conn.end();
        }
    }
    async removeByClienteIDAndCodigo(clienteID, codigo) {
        const conn = await this.getConnection();
        try {
            const [res] = await conn.query("DELETE FROM cliente_mercaderia WHERE ClienteID = ? AND codigo = ?", [clienteID, codigo]);
            if (!res.affectedRows) {
                throw new common_1.NotFoundException(`No se encontraron registros para eliminar con ClienteID: ${clienteID} y código: ${codigo}`);
            }
        }
        finally {
            await conn.end();
        }
    }
    async removeAllByClienteID(clienteID) {
        const conn = await this.getConnection();
        try {
            await conn.query("DELETE FROM cliente_mercaderia WHERE ClienteID = ?", [
                clienteID,
            ]);
        }
        finally {
            await conn.end();
        }
    }
    // ==================== CAJA ====================
    async createCaja(body) {
        const conn = await this.getConnection();
        try {
            const fechaStr = this.normalizarFecha(body.fecha);
            const [existing] = await conn.query("SELECT id FROM caja WHERE DATE(fecha) = ? LIMIT 1", [fechaStr]);
            if (existing.length > 0) {
                throw new common_1.NotFoundException("Ya existe una entrada en la caja para la fecha actual.");
            }
            const efectivo = Number(body.efectivo || 0);
            const cuentaDni = Number(body.cuenta_dni || 0);
            const fiado = Number(body.fiado || 0);
            const [res] = await conn.query("INSERT INTO caja (fecha, efectivo, cuenta_dni, fiado) VALUES (?, ?, ?, ?)", [fechaStr, efectivo, cuentaDni, fiado]);
            return {
                id: res.insertId,
                fecha: fechaStr,
                efectivo,
                cuenta_dni: cuentaDni,
                fiado,
            };
        }
        finally {
            await conn.end();
        }
    }
    async findAllCaja() {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query("SELECT * FROM caja");
            return rows;
        }
        finally {
            await conn.end();
        }
    }
    async findCajaOne(id) {
        const conn = await this.getConnection();
        try {
            const [rows] = await conn.query("SELECT * FROM caja WHERE id = ? LIMIT 1", [id]);
            if (!rows || rows.length === 0) {
                throw new common_1.NotFoundException(`Caja con ID ${id} no encontrada`);
            }
            return rows[0];
        }
        finally {
            await conn.end();
        }
    }
    async findCajaByFecha(fecha) {
        const conn = await this.getConnection();
        try {
            const fechaStr = this.normalizarFecha(fecha);
            const [rows] = await conn.query("SELECT id FROM caja WHERE DATE(fecha) = ? LIMIT 1", [fechaStr]);
            return rows.length > 0;
        }
        finally {
            await conn.end();
        }
    }
    async sumarColumnaCaja(columna, etiqueta, fecha, monto) {
        const conn = await this.getConnection();
        try {
            const fechaStr = this.normalizarFecha(fecha);
            const [rows] = await conn.query("SELECT * FROM caja WHERE DATE(fecha) = ? LIMIT 1", [fechaStr]);
            if (!rows || rows.length === 0) {
                throw new common_1.NotFoundException(`Caja con la fecha ${fechaStr} no encontrada`);
            }
            const actual = rows[0];
            const nuevoValor = Number(actual[columna] || 0) + Number(monto || 0);
            await conn.query(`UPDATE caja SET ${columna} = ? WHERE id = ?`, [
                nuevoValor,
                actual.id,
            ]);
            const [updated] = await conn.query("SELECT * FROM caja WHERE id = ? LIMIT 1", [actual.id]);
            return {
                message: `Campo "${etiqueta}" actualizado correctamente`,
                data: updated[0],
            };
        }
        finally {
            await conn.end();
        }
    }
    async actualizarEfectivo(fecha, monto) {
        return this.sumarColumnaCaja("efectivo", "efectivo", fecha, monto);
    }
    async actualizarFiado(fecha, monto) {
        return this.sumarColumnaCaja("fiado", "Fiado", fecha, monto);
    }
    async actualizarCuentaDni(fecha, monto) {
        return this.sumarColumnaCaja("cuenta_dni", "cuenta dni", fecha, monto);
    }
    async removeCaja(id) {
        const conn = await this.getConnection();
        try {
            const [res] = await conn.query("DELETE FROM caja WHERE id = ?", [
                id,
            ]);
            if (!res.affectedRows) {
                throw new common_1.NotFoundException(`Caja con ID ${id} no encontrada`);
            }
            return true;
        }
        finally {
            await conn.end();
        }
    }
    // ==================== ARCA ====================
    async facturarVenta(dto) {
        const importeTotal = Number(dto.total);
        if (!importeTotal || importeTotal <= 0) {
            return { ok: false, error: "El importe de la venta debe ser mayor a 0." };
        }
        const fecha = dto.fecha
            ? this.normalizarFecha(dto.fecha)
            : this.obtenerFechaHoy();
        const medioPago = dto.medioPago || "cuentaDni";
        const conn = await this.getConnection();
        try {
            const [rowsConfig] = await conn.query("SELECT * FROM configuracion_arca ORDER BY id ASC LIMIT 1");
            const config = rowsConfig?.[0] || null;
            const condicionIva = config?.condicion_iva || "MONOTRIBUTO";
            const puntoVenta = Number(config?.punto_venta || 1);
            const tipoComprobante = condicionIva === "MONOTRIBUTO" ? 11 : 6;
            const importeNeto = importeTotal;
            const importeIva = 0;
            const [insertRes] = await conn.query(`INSERT INTO comprobantes_arca
          (fecha, medio_pago, punto_venta, tipo_comprobante, importe_total, importe_neto, importe_iva, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pendiente')`, [
                fecha,
                medioPago,
                puntoVenta,
                tipoComprobante,
                importeTotal,
                importeNeto,
                importeIva,
            ]);
            const comprobanteId = insertRes.insertId;
            if (this.MODO_PRUEBA_SIN_ARCA) {
                const caeSimulado = String(Date.now()).slice(0, 14).padEnd(14, "0");
                const numeroSimulado = comprobanteId;
                await conn.query(`UPDATE comprobantes_arca
           SET numero_comprobante = ?, cae = ?, vencimiento_cae = ?, estado = 'aprobado', mensaje_arca = 'Simulado en modo prueba'
           WHERE id = ?`, [numeroSimulado, caeSimulado, fecha, comprobanteId]);
                return {
                    ok: true,
                    modoPrueba: true,
                    comprobanteId,
                    numeroComprobante: numeroSimulado,
                    cae: caeSimulado,
                };
            }
            return {
                ok: false,
                comprobanteId,
                error: "Conexión real a ARCA pendiente de configurar.",
            };
        }
        catch (error) {
            return {
                ok: false,
                error: error?.message || "Error al procesar comprobante en ARCA.",
            };
        }
        finally {
            await conn.end();
        }
    }
};
exports.RouterService = RouterService;
exports.RouterService = RouterService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], RouterService);
