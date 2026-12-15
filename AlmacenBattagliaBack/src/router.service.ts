import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as mysql from "mysql2/promise";

export interface FacturarVentaDto {
  total: number;
  medioPago?: string;
  fecha?: string;
}

@Injectable()
export class RouterService {
  private readonly MODO_PRUEBA_SIN_ARCA = true;

  constructor(private readonly configService: ConfigService) {}

  private async getConnection() {
    return mysql.createConnection({
      host: this.configService.get<string>("DB_HOST") || "localhost",
      port: Number(this.configService.get<number>("DB_PORT") || 3306),
      user: this.configService.get<string>("DB_USER") || "root",
      password: this.configService.get<string>("DB_PASSWORD") || "Ayacucho10",
      database: this.configService.get<string>("DB_NAME") || "cobrodigital",
    });
  }

  private obtenerFechaHoy(): string {
    const ahora = new Date();
    const y = ahora.getFullYear();
    const m = String(ahora.getMonth() + 1).padStart(2, "0");
    const d = String(ahora.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  private normalizarFecha(fecha: string | Date): string {
    if (fecha instanceof Date) {
      return fecha.toISOString().split("T")[0];
    }
    return String(fecha).split("T")[0];
  }

  // ==================== MERCADERIA ====================
  async createMercaderia(body: {
    codigo: string;
    Nombre: string;
    Precio: number;
  }) {
    const conn = await this.getConnection();
    try {
      const [existing]: any = await conn.query(
        "SELECT codigo FROM mercaderia WHERE codigo = ? LIMIT 1",
        [body.codigo],
      );
      if (existing.length > 0) {
        throw new ConflictException(
          `Ya existe una mercadería con el código ${body.codigo}`,
        );
      }
      await conn.query(
        "INSERT INTO mercaderia (codigo, Nombre, Precio) VALUES (?, ?, ?)",
        [body.codigo, body.Nombre, body.Precio],
      );
      return { codigo: body.codigo, Nombre: body.Nombre, Precio: body.Precio };
    } finally {
      await conn.end();
    }
  }

  async findAllMercaderia(filtros?: {
    Nombre_like?: string;
    Nombre_ne?: string | string[];
  }) {
    const conn = await this.getConnection();
    try {
      let sql = "SELECT codigo, Nombre, Precio FROM mercaderia WHERE 1=1";
      const params: any[] = [];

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

      const [rows]: any = await conn.query(sql, params);
      return rows;
    } finally {
      await conn.end();
    }
  }

  async findMercaderiaByCodigo(codigo: string) {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query(
        "SELECT codigo, Nombre, Precio FROM mercaderia WHERE codigo = ? LIMIT 1",
        [codigo],
      );
      if (!rows || rows.length === 0) {
        throw new NotFoundException(
          `Mercadería con código ${codigo} no encontrada`,
        );
      }
      return rows[0];
    } finally {
      await conn.end();
    }
  }

  async updateMercaderia(
    id: string,
    body: { codigo?: string; Nombre?: string; Precio?: number },
  ) {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query(
        "SELECT codigo, Nombre, Precio FROM mercaderia WHERE codigo = ? LIMIT 1",
        [id],
      );
      if (!rows || rows.length === 0) {
        throw new NotFoundException(`mercaderia con ID ${id} no encontrado`);
      }

      const actual = rows[0];
      const nuevoCodigo = body.codigo ?? actual.codigo;
      const nuevoNombre = body.Nombre ?? actual.Nombre;
      const nuevoPrecio = body.Precio ?? actual.Precio;

      await conn.query(
        "UPDATE mercaderia SET codigo = ?, Nombre = ?, Precio = ? WHERE codigo = ?",
        [nuevoCodigo, nuevoNombre, nuevoPrecio, id],
      );

      return {
        codigo: nuevoCodigo,
        Nombre: nuevoNombre,
        Precio: nuevoPrecio,
      };
    } finally {
      await conn.end();
    }
  }

  async removeMercaderia(id: string): Promise<boolean> {
    const conn = await this.getConnection();
    try {
      const [res]: any = await conn.query(
        "DELETE FROM mercaderia WHERE codigo = ?",
        [id],
      );
      if (!res.affectedRows) {
        throw new NotFoundException(`mercaderia con ID ${id} no encontrado`);
      }
      return true;
    } finally {
      await conn.end();
    }
  }

  // ==================== CLIENTES ====================
  async createCliente(body: { Nombre: string; [key: string]: any }) {
    const conn = await this.getConnection();
    try {
      const [existing]: any = await conn.query(
        "SELECT ClienteID FROM clientes WHERE Nombre = ? LIMIT 1",
        [body.Nombre],
      );
      if (existing.length > 0) {
        throw new ConflictException(
          `Ya existe un cliente con el nombre ${body.Nombre}`,
        );
      }
      const [res]: any = await conn.query(
        "INSERT INTO clientes (Nombre) VALUES (?)",
        [body.Nombre],
      );
      return { ClienteID: res.insertId, Nombre: body.Nombre };
    } finally {
      await conn.end();
    }
  }

  async findAllClientes() {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query("SELECT * FROM clientes");
      return rows;
    } finally {
      await conn.end();
    }
  }

  async findClienteOne(id: number) {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query(
        "SELECT * FROM clientes WHERE ClienteID = ? LIMIT 1",
        [id],
      );
      if (!rows || rows.length === 0) {
        throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
      }
      return rows[0];
    } finally {
      await conn.end();
    }
  }

  async updateCliente(
    id: number,
    body: { Nombre?: string; [key: string]: any },
  ) {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query(
        "SELECT * FROM clientes WHERE ClienteID = ? LIMIT 1",
        [id],
      );
      if (!rows || rows.length === 0) {
        throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
      }
      const nombre = body.Nombre ?? rows[0].Nombre;
      await conn.query("UPDATE clientes SET Nombre = ? WHERE ClienteID = ?", [
        nombre,
        id,
      ]);
      const [updated]: any = await conn.query(
        "SELECT * FROM clientes WHERE ClienteID = ? LIMIT 1",
        [id],
      );
      return updated[0];
    } finally {
      await conn.end();
    }
  }

  async removeCliente(id: number): Promise<boolean> {
    const conn = await this.getConnection();
    try {
      const [res]: any = await conn.query(
        "DELETE FROM clientes WHERE ClienteID = ?",
        [id],
      );
      if (!res.affectedRows) {
        throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
      }
      return true;
    } finally {
      await conn.end();
    }
  }

  // ==================== CLIENTE_MERCADERIA ====================
  async createClienteMercaderia(
    clienteID: number,
    codigo: string,
    _cantidad: number,
    fecha: Date | string,
  ) {
    const conn = await this.getConnection();
    try {
      const fechaStr = this.normalizarFecha(fecha || this.obtenerFechaHoy());
      const [res]: any = await conn.query(
        "INSERT INTO cliente_mercaderia (ClienteID, codigo, fecha) VALUES (?, ?, ?)",
        [clienteID, codigo, fechaStr],
      );
      return {
        id: res.insertId,
        ClienteID: clienteID,
        codigo,
        fecha: fechaStr,
      };
    } finally {
      await conn.end();
    }
  }

  async getMercaderiasPorClienteID(clienteID: number) {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query(
        `SELECT
          COALESCE(m.Nombre, 'Sin nombre') AS Nombre,
          COALESCE(m.Precio, 0) AS precio,
          cm.fecha AS fecha,
          1 AS cantidad,
          COALESCE(m.codigo, cm.codigo, '') AS codigo
         FROM cliente_mercaderia cm
         LEFT JOIN mercaderia m ON m.codigo = cm.codigo
         WHERE cm.ClienteID = ?`,
        [clienteID],
      );
      return rows;
    } finally {
      await conn.end();
    }
  }

  async getRegistrosPorClienteIDyCodigo(
    clienteID: number,
    codigo: string,
  ): Promise<{ id: number; cantidad: number }[]> {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query(
        "SELECT id FROM cliente_mercaderia WHERE ClienteID = ? AND codigo = ?",
        [clienteID, codigo],
      );
      return rows.map((r: any) => ({
        id: Number(r.id),
        cantidad: 1,
      }));
    } finally {
      await conn.end();
    }
  }

  async findAllClienteMercaderia() {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query("SELECT * FROM cliente_mercaderia");
      return rows;
    } finally {
      await conn.end();
    }
  }

  async getIdsClienteMercaderiaPorClienteID(
    clienteID: number,
  ): Promise<number[]> {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query(
        "SELECT id FROM cliente_mercaderia WHERE ClienteID = ?",
        [clienteID],
      );
      return rows.map((r: any) => Number(r.id));
    } finally {
      await conn.end();
    }
  }

  async getIdsClienteMercaderiaPorClienteIDyCodigo(
    clienteID: number,
    codigo: string,
  ): Promise<number[]> {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query(
        "SELECT id FROM cliente_mercaderia WHERE ClienteID = ? AND codigo = ?",
        [clienteID, codigo],
      );
      return rows.map((r: any) => Number(r.id));
    } finally {
      await conn.end();
    }
  }

  async contarRegistrosPorClienteID(clienteID: number): Promise<number> {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query(
        "SELECT COUNT(*) AS total FROM cliente_mercaderia WHERE ClienteID = ?",
        [clienteID],
      );
      return Number(rows?.[0]?.total || 0);
    } finally {
      await conn.end();
    }
  }

  async removeClienteMercaderia(id: number): Promise<boolean> {
    const conn = await this.getConnection();
    try {
      const [res]: any = await conn.query(
        "DELETE FROM cliente_mercaderia WHERE id = ?",
        [id],
      );
      if (!res.affectedRows) {
        throw new NotFoundException(
          `Relación Cliente-Mercaderia con ID ${id} no encontrada`,
        );
      }
      return true;
    } finally {
      await conn.end();
    }
  }

  async removeByClienteIDAndCodigo(
    clienteID: number,
    codigo: string,
  ): Promise<void> {
    const conn = await this.getConnection();
    try {
      const [res]: any = await conn.query(
        "DELETE FROM cliente_mercaderia WHERE ClienteID = ? AND codigo = ?",
        [clienteID, codigo],
      );
      if (!res.affectedRows) {
        throw new NotFoundException(
          `No se encontraron registros para eliminar con ClienteID: ${clienteID} y código: ${codigo}`,
        );
      }
    } finally {
      await conn.end();
    }
  }

  async removeAllByClienteID(clienteID: number): Promise<void> {
    const conn = await this.getConnection();
    try {
      await conn.query("DELETE FROM cliente_mercaderia WHERE ClienteID = ?", [
        clienteID,
      ]);
    } finally {
      await conn.end();
    }
  }

  // ==================== CAJA ====================
  async createCaja(body: {
    fecha: string;
    efectivo?: number;
    cuenta_dni?: number;
    fiado?: number;
  }) {
    const conn = await this.getConnection();
    try {
      const fechaStr = this.normalizarFecha(body.fecha);
      const [existing]: any = await conn.query(
        "SELECT id FROM caja WHERE DATE(fecha) = ? LIMIT 1",
        [fechaStr],
      );
      if (existing.length > 0) {
        throw new NotFoundException(
          "Ya existe una entrada en la caja para la fecha actual.",
        );
      }

      const efectivo = Number(body.efectivo || 0);
      const cuentaDni = Number(body.cuenta_dni || 0);
      const fiado = Number(body.fiado || 0);

      const [res]: any = await conn.query(
        "INSERT INTO caja (fecha, efectivo, cuenta_dni, fiado) VALUES (?, ?, ?, ?)",
        [fechaStr, efectivo, cuentaDni, fiado],
      );

      return {
        id: res.insertId,
        fecha: fechaStr,
        efectivo,
        cuenta_dni: cuentaDni,
        fiado,
      };
    } finally {
      await conn.end();
    }
  }

  async findAllCaja() {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query("SELECT * FROM caja");
      return rows;
    } finally {
      await conn.end();
    }
  }

  async findCajaOne(id: number) {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query(
        "SELECT * FROM caja WHERE id = ? LIMIT 1",
        [id],
      );
      if (!rows || rows.length === 0) {
        throw new NotFoundException(`Caja con ID ${id} no encontrada`);
      }
      return rows[0];
    } finally {
      await conn.end();
    }
  }

  async findCajaByFecha(fecha: string): Promise<boolean> {
    const conn = await this.getConnection();
    try {
      const fechaStr = this.normalizarFecha(fecha);
      const [rows]: any = await conn.query(
        "SELECT id FROM caja WHERE DATE(fecha) = ? LIMIT 1",
        [fechaStr],
      );
      return rows.length > 0;
    } finally {
      await conn.end();
    }
  }

  private async sumarColumnaCaja(
    columna: "efectivo" | "fiado" | "cuenta_dni",
    etiqueta: string,
    fecha: string,
    monto: number,
  ) {
    const conn = await this.getConnection();
    try {
      const fechaStr = this.normalizarFecha(fecha);
      const [rows]: any = await conn.query(
        "SELECT * FROM caja WHERE DATE(fecha) = ? LIMIT 1",
        [fechaStr],
      );
      if (!rows || rows.length === 0) {
        throw new NotFoundException(
          `Caja con la fecha ${fechaStr} no encontrada`,
        );
      }

      const actual = rows[0];
      const nuevoValor = Number(actual[columna] || 0) + Number(monto || 0);

      await conn.query(`UPDATE caja SET ${columna} = ? WHERE id = ?`, [
        nuevoValor,
        actual.id,
      ]);

      const [updated]: any = await conn.query(
        "SELECT * FROM caja WHERE id = ? LIMIT 1",
        [actual.id],
      );

      return {
        message: `Campo "${etiqueta}" actualizado correctamente`,
        data: updated[0],
      };
    } finally {
      await conn.end();
    }
  }

  async actualizarEfectivo(fecha: string, monto: number) {
    return this.sumarColumnaCaja("efectivo", "efectivo", fecha, monto);
  }

  async actualizarFiado(fecha: string, monto: number) {
    return this.sumarColumnaCaja("fiado", "Fiado", fecha, monto);
  }

  async actualizarCuentaDni(fecha: string, monto: number) {
    return this.sumarColumnaCaja("cuenta_dni", "cuenta dni", fecha, monto);
  }

  async removeCaja(id: number): Promise<boolean> {
    const conn = await this.getConnection();
    try {
      const [res]: any = await conn.query("DELETE FROM caja WHERE id = ?", [
        id,
      ]);
      if (!res.affectedRows) {
        throw new NotFoundException(`Caja con ID ${id} no encontrada`);
      }
      return true;
    } finally {
      await conn.end();
    }
  }

  // ==================== ARCA ====================
  async facturarVenta(dto: FacturarVentaDto) {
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
      const [rowsConfig]: any = await conn.query(
        "SELECT * FROM configuracion_arca ORDER BY id ASC LIMIT 1",
      );
      const config = rowsConfig?.[0] || null;

      const condicionIva = config?.condicion_iva || "MONOTRIBUTO";
      const puntoVenta = Number(config?.punto_venta || 1);
      const tipoComprobante = condicionIva === "MONOTRIBUTO" ? 11 : 6;

      const importeNeto = importeTotal;
      const importeIva = 0;

      const [insertRes]: any = await conn.query(
        `INSERT INTO comprobantes_arca
          (fecha, medio_pago, punto_venta, tipo_comprobante, importe_total, importe_neto, importe_iva, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pendiente')`,
        [
          fecha,
          medioPago,
          puntoVenta,
          tipoComprobante,
          importeTotal,
          importeNeto,
          importeIva,
        ],
      );

      const comprobanteId = insertRes.insertId;

      if (this.MODO_PRUEBA_SIN_ARCA) {
        const caeSimulado = String(Date.now()).slice(0, 14).padEnd(14, "0");
        const numeroSimulado = comprobanteId;

        await conn.query(
          `UPDATE comprobantes_arca
           SET numero_comprobante = ?, cae = ?, vencimiento_cae = ?, estado = 'aprobado', mensaje_arca = 'Simulado en modo prueba'
           WHERE id = ?`,
          [numeroSimulado, caeSimulado, fecha, comprobanteId],
        );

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
    } catch (error: any) {
      return {
        ok: false,
        error: error?.message || "Error al procesar comprobante en ARCA.",
      };
    } finally {
      await conn.end();
    }
  }
}
