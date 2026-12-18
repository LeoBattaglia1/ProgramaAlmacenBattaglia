import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as fs from "fs";
import * as path from "path";

// eslint-disable-next-line @typescript-eslint/no-var-requires
const mysqldump = require("mysqldump");
// eslint-disable-next-line @typescript-eslint/no-var-requires
const cron = require("node-cron");

export interface ResultadoBackup {
  success: boolean;
  path?: string;
  archivo?: string;
  unidad?: string;
  timestamp?: string;
  error?: string;
}

@Injectable()
export class BackupService implements OnModuleInit {
  private readonly logger = new Logger(BackupService.name);
  private cronTask: { stop?: () => void } | null = null;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const enabled =
      String(
        this.configService.get<string>("BACKUP_CRON_ENABLED") ?? "true",
      ) !== "false";
    if (enabled) {
      this.iniciarProgramadorDeRespaldos();
    }
  }

  private encontrarUnidadPendrive(): string | null {
    const forzada = (this.configService.get<string>("BACKUP_USB_DRIVE") || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z]/g, "");

    const letras = forzada
      ? [forzada]
      : [
          "D",
          "E",
          "F",
          "G",
          "H",
          "I",
          "J",
          "K",
          "L",
          "M",
          "N",
          "O",
          "P",
          "Q",
          "R",
          "S",
          "T",
          "U",
          "V",
          "W",
          "X",
          "Y",
          "Z",
        ];

    for (const letra of letras) {
      if (letra === "C") continue;
      const rutaUnidad = `${letra}:\\`;
      try {
        if (!fs.existsSync(rutaUnidad)) continue;
        fs.readdirSync(rutaUnidad);

        // Prueba rápida de escritura para descartar lectores vacíos o solo lectura
        const probeFile = path.join(
          rutaUnidad,
          `.backup_probe_${process.pid}.tmp`,
        );
        fs.writeFileSync(probeFile, "", "utf8");
        fs.unlinkSync(probeFile);

        return rutaUnidad;
      } catch {
        // Unidad no lista, sin medio o sin permiso de escritura
      }
    }

    return null;
  }

  async generarRespaldoSQL(): Promise<ResultadoBackup> {
    const timestamp = new Date().toISOString();
    try {
      const unidadDetectada = this.encontrarUnidadPendrive();
      if (!unidadDetectada) {
        throw new Error(
          "No se detectó ningún pendrive o memoria extraíble con escritura disponible.",
        );
      }

      const dbConfig = {
        host: this.configService.get<string>("DB_HOST") || "localhost",
        port: Number(this.configService.get<number>("DB_PORT") || 3306),
        user: this.configService.get<string>("DB_USER") || "root",
        password: this.configService.get<string>("DB_PASSWORD") || "Ayacucho10",
        database:
          this.configService.get<string>("DB_NAME") || "despensaelmandadito",
      };

      const nombreArchivo =
        this.configService.get<string>("BACKUP_FILE_NAME") ||
        "Base de datos Despensa El Mandadito.sql";
      const rutaDestino = path.join(unidadDetectada, nombreArchivo);
      const rutaTemporal = path.join(unidadDetectada, `${nombreArchivo}.tmp`);

      await mysqldump({
        connection: dbConfig,
        dumpToFile: rutaTemporal,
      });

      if (!fs.existsSync(rutaTemporal)) {
        throw new Error(
          `No se pudo generar el archivo temporal en ${unidadDetectada}.`,
        );
      }

      // Reemplazo atómico en Windows: borrar destino previo si existe y mover .tmp
      if (fs.existsSync(rutaDestino)) {
        fs.unlinkSync(rutaDestino);
      }
      fs.renameSync(rutaTemporal, rutaDestino);

      return {
        success: true,
        path: rutaDestino,
        archivo: nombreArchivo,
        unidad: unidadDetectada,
        timestamp,
      };
    } catch (error: any) {
      const msg = error?.message || String(error);
      this.logger.error(`Error al generar el respaldo: ${msg}`);
      return { success: false, error: msg, timestamp };
    }
  }

  iniciarProgramadorDeRespaldos() {
    if (this.cronTask?.stop) {
      this.cronTask.stop();
    }

    const expresion =
      this.configService.get<string>("BACKUP_CRON_EXPR") ||
      "0 10,12,16,18,20 * * *";

    this.cronTask = cron.schedule(expresion, async () => {
      this.logger.log(
        "Ejecutando respaldo automático programado en pendrive...",
      );
      const resultado = await this.generarRespaldoSQL();
      if (resultado.success) {
        this.logger.log(
          `Respaldo automático actualizado en: ${resultado.path}`,
        );
      } else {
        this.logger.warn(
          `Respaldo automático omitido/fallido: ${resultado.error}`,
        );
      }
    });
  }

  obtenerEstadoUnidad() {
    const unidad = this.encontrarUnidadPendrive();
    return {
      usbDetectado: Boolean(unidad),
      unidad,
      archivo:
        this.configService.get<string>("BACKUP_FILE_NAME") ||
        "Base de datos Despensa El Mandadito.sql",
    };
  }
}
