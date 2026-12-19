import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as mysql from "mysql2/promise";
import { ArcaService } from "./arca/arca.service";

export type ArcaEnv = "homo" | "prod";

export interface FacturarVentaDto {
  total: number;
  medioPago?: string;
  fecha?: string;
  clienteId?: number;
  cajaId?: number;
  ptoVta?: number;
  cbteTipo?: number;
  docTipo?: number;
  docNro?: string | number;
  importeNeto?: number;
  importeIva?: number;
}

@Injectable()
export class RouterService {
  constructor(
    private readonly configService: ConfigService,
    private readonly arcaService: ArcaService,
  ) {}

  private async getConnection() {
    return mysql.createConnection({
      host: this.configService.get<string>("DB_HOST") || "localhost",
      port: Number(this.configService.get<number>("DB_PORT") || 3306),
      user: this.configService.get<string>("DB_USER") || "root",
      password: this.configService.get<string>("DB_PASSWORD") || "Ayacucho10",
      database:
        this.configService.get<string>("DB_NAME") || "despensaelmandadito",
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

  private async registrarEventoArca(
    conn: mysql.Connection,
    params: {
      comprobanteId: number | null;
      env: ArcaEnv;
      operacion: string;
      nivel: "info" | "warn" | "error";
      codigo?: string | null;
      mensaje: string;
      detalle?: unknown;
    },
  ): Promise<void> {
    await conn.query(
      `INSERT INTO arca_comprobante_eventos
        (comprobante_id, env, operacion, nivel, codigo, mensaje, detalle_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        params.comprobanteId,
        params.env,
        params.operacion,
        params.nivel,
        params.codigo || null,
        params.mensaje,
        params.detalle ? JSON.stringify(params.detalle) : null,
      ],
    );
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
  async createCliente(body: {
    Nombre: string;
    Telefono?: string | null;
    Direccion?: string | null;
    [key: string]: any;
  }) {
    const nombre = String(body?.Nombre || "").trim();
    if (!nombre) {
      throw new BadRequestException("El nombre del cliente es obligatorio");
    }

    const telefono = String(body?.Telefono ?? "").trim();
    const direccion = String(body?.Direccion ?? "").trim();

    const conn = await this.getConnection();
    try {
      const [existing]: any = await conn.query(
        "SELECT ClienteID FROM clientes WHERE LOWER(TRIM(Nombre)) = LOWER(?) LIMIT 1",
        [nombre],
      );
      if (existing.length > 0) {
        throw new ConflictException(
          `Ya existe un cliente con el nombre ${nombre}`,
        );
      }

      const [res]: any = await conn.query(
        "INSERT INTO clientes (Nombre, Telefono, Direccion) VALUES (?, ?, ?)",
        [nombre, telefono, direccion],
      );

      return {
        ClienteID: res.insertId,
        Nombre: nombre,
        Telefono: telefono,
        Direccion: direccion,
      };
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
    body: {
      Nombre?: string;
      Telefono?: string | null;
      Direccion?: string | null;
      [key: string]: any;
    },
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

      const actual = rows[0];
      const nombre =
        body.Nombre !== undefined ? String(body.Nombre).trim() : actual.Nombre;
      if (!nombre) {
        throw new BadRequestException("El nombre del cliente es obligatorio");
      }

      const [dup]: any = await conn.query(
        "SELECT ClienteID FROM clientes WHERE LOWER(TRIM(Nombre)) = LOWER(?) AND ClienteID <> ? LIMIT 1",
        [nombre, id],
      );
      if (dup.length > 0) {
        throw new ConflictException(
          `Ya existe un cliente con el nombre ${nombre}`,
        );
      }

      const telefono =
        body.Telefono !== undefined
          ? String(body.Telefono ?? "").trim()
          : actual.Telefono;
      const direccion =
        body.Direccion !== undefined
          ? String(body.Direccion ?? "").trim()
          : actual.Direccion;

      await conn.query(
        "UPDATE clientes SET Nombre = ?, Telefono = ?, Direccion = ? WHERE ClienteID = ?",
        [nombre, telefono, direccion, id],
      );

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
  async createClienteMercaderia(body: {
    ClienteID: number;
    codigo?: string | null;
    cantidad: number;
    fecha: Date | string;
    esLibre?: boolean;
    montoUnitario?: number;
    conceptoLibre?: string;
  }) {
    const conn = await this.getConnection();
    try {
      const fechaStr = this.normalizarFecha(
        body.fecha || this.obtenerFechaHoy(),
      );
      const cant = Number(body.cantidad ?? 1);
      const esLibre = body.esLibre ? 1 : 0;
      const codigo = esLibre ? null : body.codigo ?? null;
      const montoUnitario =
        esLibre && body.montoUnitario !== undefined
          ? Number(body.montoUnitario)
          : null;
      const conceptoLibre = esLibre
        ? body.conceptoLibre || `Importe sin código (${fechaStr})`
        : null;

      const [res]: any = await conn.query(
        `INSERT INTO cliente_mercaderia
          (ClienteID, codigo, cantidad, fecha, es_libre, monto_unitario, concepto_libre)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          body.ClienteID,
          codigo,
          cant,
          fechaStr,
          esLibre,
          montoUnitario,
          conceptoLibre,
        ],
      );

      return {
        id: res.insertId,
        ClienteID: body.ClienteID,
        codigo,
        cantidad: cant,
        fecha: fechaStr,
        esLibre: Boolean(esLibre),
        montoUnitario,
        conceptoLibre,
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
          cm.id AS id,
          CASE
            WHEN COALESCE(cm.es_libre, 0) = 1
              THEN COALESCE(cm.concepto_libre, 'Importe sin código')
            ELSE COALESCE(m.Nombre, 'Sin nombre')
          END AS Nombre,
          CASE
            WHEN COALESCE(cm.es_libre, 0) = 1
              THEN COALESCE(cm.monto_unitario, 0)
            ELSE COALESCE(m.Precio, 0)
          END AS precio,
          cm.fecha AS fecha,
          COALESCE(cm.cantidad, 1) AS cantidad,
          COALESCE(cm.codigo, m.codigo, '') AS codigo,
          COALESCE(cm.es_libre, 0) AS esLibre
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
        "SELECT id, COALESCE(cantidad, 1) AS cantidad FROM cliente_mercaderia WHERE ClienteID = ? AND codigo = ?",
        [clienteID, codigo],
      );
      return rows.map((r: any) => ({
        id: Number(r.id),
        cantidad: Number(r.cantidad || 1),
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

  // ==================== CLIENTE_AJUSTES ====================
  async getAjustesPendientesCliente(clienteID: number) {
    const conn = await this.getConnection();
    try {
      const [rows]: any = await conn.query(
        `SELECT
          id,
          ClienteID,
          fecha,
          tipo,
          monto,
          estado,
          observacion,
          arca_comprobante_id,
          created_at
         FROM cliente_ajustes
         WHERE ClienteID = ? AND estado = 'pendiente'
         ORDER BY fecha ASC, id ASC`,
        [clienteID],
      );
      return rows;
    } finally {
      await conn.end();
    }
  }

  async createClienteAjuste(body: {
    clienteId?: number;
    ClienteID?: number;
    tipo?:
      | "credito_pendiente"
      | "pago_a_cuenta"
      | "ajuste"
      | "recargo"
      | "descuento";
    monto: number;
    motivo?: string;
    observacion?: string;
    fecha?: string;
    arcaComprobanteId?: number | null;
  }) {
    const clienteId = Number(body.clienteId ?? body.ClienteID);
    if (!clienteId) {
      throw new BadRequestException("clienteId es obligatorio");
    }

    const monto = Number(body.monto);
    if (!Number.isFinite(monto) || monto <= 0) {
      throw new BadRequestException("monto debe ser mayor a 0");
    }

    const tipoMap: Record<
      string,
      "credito_pendiente" | "pago_a_cuenta" | "ajuste"
    > = {
      credito_pendiente: "credito_pendiente",
      pago_a_cuenta: "pago_a_cuenta",
      ajuste: "ajuste",
      descuento: "pago_a_cuenta",
      recargo: "ajuste",
    };
    const tipo = tipoMap[body.tipo || "ajuste"];
    if (!tipo) {
      throw new BadRequestException("tipo de ajuste no válido");
    }

    const observacion = body.observacion ?? body.motivo ?? null;
    const arcaComprobanteId =
      body.arcaComprobanteId !== undefined ? body.arcaComprobanteId : null;

    const conn = await this.getConnection();
    try {
      const [cli]: any = await conn.query(
        "SELECT ClienteID FROM clientes WHERE ClienteID = ? LIMIT 1",
        [clienteId],
      );
      if (!cli?.length) {
        throw new NotFoundException(`Cliente ${clienteId} no encontrado`);
      }

      const fechaStr = this.normalizarFecha(
        body.fecha || this.obtenerFechaHoy(),
      );
      const [res]: any = await conn.query(
        `INSERT INTO cliente_ajustes
          (ClienteID, fecha, tipo, monto, estado, observacion, arca_comprobante_id)
         VALUES (?, ?, ?, ?, 'pendiente', ?, ?)`,
        [clienteId, fechaStr, tipo, monto, observacion, arcaComprobanteId],
      );

      return {
        id: res.insertId,
        ClienteID: clienteId,
        fecha: fechaStr,
        tipo,
        monto,
        estado: "pendiente",
        observacion,
        arca_comprobante_id: arcaComprobanteId,
      };
    } finally {
      await conn.end();
    }
  }

  async aplicarTodosAjustesCliente(clienteID: number) {
    const conn = await this.getConnection();
    try {
      const [res]: any = await conn.query(
        `UPDATE cliente_ajustes
         SET estado = 'aplicado'
         WHERE ClienteID = ? AND estado = 'pendiente'`,
        [clienteID],
      );
      return {
        ok: true,
        clienteId: clienteID,
        actualizados: Number(res.affectedRows || 0),
      };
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
        throw new ConflictException(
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
    if (!Number.isFinite(importeTotal) || importeTotal <= 0) {
      return { ok: false, error: "El importe de la venta debe ser mayor a 0." };
    }

    const fecha = dto.fecha
      ? this.normalizarFecha(dto.fecha)
      : this.obtenerFechaHoy();
    const medioPago = dto.medioPago || "cuentaDni";
    const env = (this.configService.get<string>("ARCA_ENV") ||
      "homo") as ArcaEnv;
    const cuitEnv =
      this.configService.get<string>("ARCA_CUIT") || "20285630038";
    const mockMode =
      String(this.configService.get<string>("ARCA_MOCK") || "false") === "true";

    const conn = await this.getConnection();

    try {
      const [cfgRows]: any = await conn.query(
        `SELECT * FROM arca_config
         WHERE cuit = ? AND env = ? AND activo = 1
         ORDER BY id ASC LIMIT 1`,
        [cuitEnv, env],
      );
      const cfg = cfgRows?.[0] || null;

      const ptoVta = Number(
        dto.ptoVta ??
          cfg?.pto_vta ??
          this.configService.get<number>("ARCA_PTO_VTA") ??
          6,
      );
      const cbteTipo = Number(
        dto.cbteTipo ??
          cfg?.cbte_tipo_default ??
          this.configService.get<number>("ARCA_TIPO_CBTE") ??
          6,
      );

      let clienteId: number | null =
        dto.clienteId !== undefined ? Number(dto.clienteId) : null;
      if (clienteId !== null) {
        const [cli]: any = await conn.query(
          "SELECT ClienteID FROM clientes WHERE ClienteID = ? LIMIT 1",
          [clienteId],
        );
        if (!cli?.length) {
          throw new NotFoundException(`Cliente ${clienteId} no encontrado`);
        }
      }

      let cajaId: number | null =
        dto.cajaId !== undefined ? Number(dto.cajaId) : null;
      if (cajaId !== null) {
        const [caj]: any = await conn.query(
          "SELECT id FROM caja WHERE id = ? LIMIT 1",
          [cajaId],
        );
        if (!caj?.length) {
          throw new NotFoundException(`Caja ${cajaId} no encontrada`);
        }
      }

      const impNeto =
        dto.importeNeto !== undefined
          ? Number(dto.importeNeto)
          : cbteTipo === 11
            ? importeTotal
            : Number((importeTotal / 1.21).toFixed(2));
      const impIva =
        dto.importeIva !== undefined
          ? Number(dto.importeIva)
          : cbteTipo === 11
            ? 0
            : Number((importeTotal - impNeto).toFixed(2));

      const docTipo = Number(dto.docTipo ?? 99);
      const docNro = Number(dto.docNro ?? 0) || 0;

      if (mockMode) {
        const caeSimulado = String(Date.now()).slice(0, 14).padEnd(14, "0");
        await conn.beginTransaction();
        const [insertRes]: any = await conn.query(
          `INSERT INTO arca_comprobantes
            (cliente_id, caja_id, env, cuit, pto_vta, cbte_tipo, cbte_nro,
             concepto, doc_tipo, doc_nro, cbte_fch, imp_total, imp_neto, imp_iva,
             cae, cae_fch_vto, resultado, estado, request_json, response_json)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, 'A', 'aprobado', ?, ?)`,
          [
            clienteId,
            cajaId,
            env,
            cuitEnv,
            ptoVta,
            cbteTipo,
            Date.now() % 100000000,
            docTipo,
            docNro,
            fecha,
            importeTotal,
            impNeto,
            impIva,
            caeSimulado,
            fecha,
            JSON.stringify({ dto, medioPago }),
            JSON.stringify({ modoPrueba: true }),
          ],
        );
        await conn.commit();

        return {
          ok: true,
          modoPrueba: true,
          comprobanteId: insertRes.insertId,
          cae: caeSimulado,
        };
      }

      const resultadoArca: any = await this.arcaService.emitirComprobante({
        ptoVta,
        cbteTipo,
        concepto: 1,
        docTipo,
        docNro,
        cbteFch: fecha,
        impTotal: importeTotal,
        impNeto,
        impIva,
      } as any);

      const resultadoCod = String(resultadoArca?.resultado || "");
      const cae = resultadoArca?.cae ? String(resultadoArca.cae) : null;
      const caeVto = resultadoArca?.caeVto
        ? String(resultadoArca.caeVto)
        : null;
      const cbteNro = Number(resultadoArca?.nroComprobante || 0);
      const ok =
        Boolean(resultadoArca?.ok) || (resultadoCod === "A" && Boolean(cae));

      const rawObs = resultadoArca?.observaciones;
      const observaciones = Array.isArray(rawObs)
        ? rawObs
        : rawObs
          ? [rawObs]
          : [];

      const rawErr = resultadoArca?.errores;
      const errores = Array.isArray(rawErr) ? rawErr : rawErr ? [rawErr] : [];

      const primerError = errores[0] || observaciones[0] || null;
      const mensajeError =
        resultadoArca?.error ||
        primerError?.Msg ||
        primerError?.msg ||
        "Comprobante rechazado por ARCA";

      if (!ok || !cae || !cbteNro) {
        return {
          ok: false,
          env,
          ptoVta: Number(resultadoArca?.ptoVta ?? ptoVta),
          cbteTipo: Number(resultadoArca?.cbteTipo ?? cbteTipo),
          numeroComprobante: cbteNro,
          observaciones,
          errores,
          error: mensajeError,
        };
      }

      await conn.beginTransaction();
      const [insertRes]: any = await conn.query(
        `INSERT INTO arca_comprobantes
          (cliente_id, caja_id, env, cuit, pto_vta, cbte_tipo, cbte_nro,
           concepto, doc_tipo, doc_nro, cbte_fch, imp_total, imp_neto, imp_iva,
           cae, cae_fch_vto, resultado, estado, request_json, response_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, 'A', 'aprobado', ?, ?)`,
        [
          clienteId,
          cajaId,
          env,
          cuitEnv,
          ptoVta,
          cbteTipo,
          cbteNro,
          docTipo,
          docNro,
          fecha,
          importeTotal,
          impNeto,
          impIva,
          cae,
          caeVto,
          JSON.stringify(resultadoArca?.requestPayload ?? { dto, medioPago }),
          JSON.stringify(resultadoArca ?? {}),
        ],
      );
      const comprobanteId = insertRes.insertId;

      await this.registrarEventoArca(conn, {
        comprobanteId,
        env,
        operacion: "FECAESolicitar",
        nivel: "info",
        codigo: resultadoCod || "A",
        mensaje: `CAE ${cae} otorgado para cbte ${cbteNro}`,
        detalle: { errores, observaciones },
      });
      await conn.commit();

      return {
        ok: true,
        env,
        comprobanteId,
        ptoVta: Number(resultadoArca?.ptoVta ?? ptoVta),
        cbteTipo: Number(resultadoArca?.cbteTipo ?? cbteTipo),
        numeroComprobante: cbteNro,
        cae,
        vencimientoCae: caeVto,
        observaciones,
        errores,
        error: null,
      };
    } catch (error: any) {
      try {
        await conn.rollback();
      } catch {
        // ignorar si no había transacción activa
      }
      return {
        ok: false,
        error: error?.message || "Error al procesar comprobante en ARCA.",
      };
    } finally {
      await conn.end();
    }
  }

  async aplicarAjusteCliente(ajusteId: number) {
    const conn = await this.getConnection();
    try {
      const [result]: any = await conn.execute(
        `UPDATE cliente_ajustes SET estado = 'aplicado' WHERE id = ? AND estado = 'pendiente'`,
        [Number(ajusteId)],
      );
      return {
        ok: true,
        id: Number(ajusteId),
        actualizados: Number(result?.affectedRows || 0),
      };
    } finally {
      await conn.end().catch(() => null);
    }
  }
}
