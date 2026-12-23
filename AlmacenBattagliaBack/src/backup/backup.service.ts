import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { execFile } from "child_process";
import { promisify } from "util";
import * as fs from "fs";
import * as path from "path";

const execFileAsync = promisify(execFile);
// eslint-disable-next-line @typescript-eslint/no-var-requires
const cron = require("node-cron");

export interface ResultadoBackup {
  success: boolean;
  path?: string;
  archivo?: string;
  sizeBytes?: number;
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

        const probeFile = path.join(
          rutaUnidad,
          `.backup_probe_${process.pid}.tmp`,
        );
        fs.writeFileSync(probeFile, "", "utf8");
        fs.unlinkSync(probeFile);

        return rutaUnidad;
      } catch {
        // Unidad no lista o sin permiso de escritura
      }
    }

    return null;
  }

  private obtenerRutaDestino(): {
    carpeta: string;
    archivo: string;
    rutaDestino: string;
  } {
    const dirEnv = (this.configService.get<string>("BACKUP_DIR") || "").trim();
    const carpeta =
      dirEnv && fs.existsSync(dirEnv) ? dirEnv : this.encontrarUnidadPendrive();

    if (!carpeta) {
      throw new Error(
        "No se detectó el pendrive configurado ni ninguna memoria extraíble con escritura disponible.",
      );
    }

    const archivo =
      this.configService.get<string>("BACKUP_FILE_NAME") ||
      "Base de datos Despensa El Mandadito.sql";

    return {
      carpeta,
      archivo,
      rutaDestino: path.join(carpeta, archivo),
    };
  }

  obtenerEstadoUnidad() {
    try {
      const { carpeta, archivo, rutaDestino } = this.obtenerRutaDestino();
      return {
        usbDetectado: true,
        unidad: carpeta,
        archivo,
        rutaDestino,
      };
    } catch {
      return {
        usbDetectado: false,
        unidad: null,
        archivo:
          this.configService.get<string>("BACKUP_FILE_NAME") ||
          "Base de datos Despensa El Mandadito.sql",
      };
    }
  }

  async generarRespaldoSQL(): Promise<ResultadoBackup> {
    const timestamp = new Date().toISOString();
    let rutaTemporal = "";

    try {
      const { carpeta, archivo, rutaDestino } = this.obtenerRutaDestino();

      if (!fs.existsSync(carpeta)) {
        fs.mkdirSync(carpeta, { recursive: true });
      }

      rutaTemporal = `${rutaDestino}.tmp`;
      if (fs.existsSync(rutaTemporal)) {
        fs.unlinkSync(rutaTemporal);
      }

      const host = this.configService.get<string>("DB_HOST") || "localhost";
      const port = String(this.configService.get<number>("DB_PORT") || 3306);
      const user = this.configService.get<string>("DB_USER") || "root3";
      const password =
        this.configService.get<string>("DB_PASSWORD") || "Despensa10";
      const database =
        this.configService.get<string>("DB_NAME") || "despensaelmandadito";

      const mysqldumpBin =
        this.configService.get<string>("MYSQLDUMP_PATH") || "mysqldump";

      await execFileAsync(
        mysqldumpBin,
        [
          `-u${user}`,
          `-p${password}`,
          "-h",
          host,
          "-P",
          port,
          "--result-file",
          rutaTemporal,
          database,
        ],
        { windowsHide: true },
      );

      if (!fs.existsSync(rutaTemporal)) {
        throw new Error(`No se generó el archivo temporal en ${carpeta}.`);
      }

      const stats = fs.statSync(rutaTemporal);
      if (stats.size <= 0) {
        fs.unlinkSync(rutaTemporal);
        throw new Error("El respaldo se generó vacío (0 bytes).");
      }

      if (fs.existsSync(rutaDestino)) {
        fs.unlinkSync(rutaDestino);
      }
      fs.renameSync(rutaTemporal, rutaDestino);

      return {
        success: true,
        path: rutaDestino,
        archivo,
        sizeBytes: stats.size,
        timestamp,
      };
    } catch (error: any) {
      if (rutaTemporal && fs.existsSync(rutaTemporal)) {
        try {
          fs.unlinkSync(rutaTemporal);
        } catch {
          // ignorar
        }
      }
      const msg = error?.stderr || error?.message || String(error);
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
      this.logger.log("Ejecutando respaldo automático programado...");
      const resultado = await this.generarRespaldoSQL();
      if (resultado.success) {
        this.logger.log(
          `Respaldo automático actualizado en: ${resultado.path} (${resultado.sizeBytes} bytes)`,
        );
      } else {
        this.logger.warn(`Respaldo automático fallido: ${resultado.error}`);
      }
    });
  }
}
