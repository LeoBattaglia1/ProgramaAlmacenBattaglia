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
var BackupService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackupService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const child_process_1 = require("child_process");
const util_1 = require("util");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const execFileAsync = (0, util_1.promisify)(child_process_1.execFile);
// eslint-disable-next-line @typescript-eslint/no-var-requires
const cron = require("node-cron");
let BackupService = BackupService_1 = class BackupService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(BackupService_1.name);
        this.cronTask = null;
    }
    onModuleInit() {
        const enabled = String(this.configService.get("BACKUP_CRON_ENABLED") ?? "true") !== "false";
        if (enabled) {
            this.iniciarProgramadorDeRespaldos();
        }
    }
    encontrarUnidadPendrive() {
        const forzada = (this.configService.get("BACKUP_USB_DRIVE") || "")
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
            if (letra === "C")
                continue;
            const rutaUnidad = `${letra}:\\`;
            try {
                if (!fs.existsSync(rutaUnidad))
                    continue;
                fs.readdirSync(rutaUnidad);
                const probeFile = path.join(rutaUnidad, `.backup_probe_${process.pid}.tmp`);
                fs.writeFileSync(probeFile, "", "utf8");
                fs.unlinkSync(probeFile);
                return rutaUnidad;
            }
            catch {
                // Unidad no lista o sin permiso de escritura
            }
        }
        return null;
    }
    obtenerRutaDestino() {
        const dirEnv = (this.configService.get("BACKUP_DIR") || "").trim();
        const carpeta = dirEnv && fs.existsSync(dirEnv) ? dirEnv : this.encontrarUnidadPendrive();
        if (!carpeta) {
            throw new Error("No se detectó el pendrive configurado ni ninguna memoria extraíble con escritura disponible.");
        }
        const archivo = this.configService.get("BACKUP_FILE_NAME") ||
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
        }
        catch {
            return {
                usbDetectado: false,
                unidad: null,
                archivo: this.configService.get("BACKUP_FILE_NAME") ||
                    "Base de datos Despensa El Mandadito.sql",
            };
        }
    }
    async generarRespaldoSQL() {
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
            const host = this.configService.get("DB_HOST") || "localhost";
            const port = String(this.configService.get("DB_PORT") || 3306);
            const user = this.configService.get("DB_USER") || "root3";
            const password = this.configService.get("DB_PASSWORD") || "Despensa10";
            const database = this.configService.get("DB_NAME") || "despensaelmandadito";
            const mysqldumpBin = this.configService.get("MYSQLDUMP_PATH") || "mysqldump";
            await execFileAsync(mysqldumpBin, [
                `-u${user}`,
                `-p${password}`,
                "-h",
                host,
                "-P",
                port,
                "--result-file",
                rutaTemporal,
                database,
            ], { windowsHide: true });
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
        }
        catch (error) {
            if (rutaTemporal && fs.existsSync(rutaTemporal)) {
                try {
                    fs.unlinkSync(rutaTemporal);
                }
                catch {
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
        const expresion = this.configService.get("BACKUP_CRON_EXPR") ||
            "0 10,12,16,18,20 * * *";
        this.cronTask = cron.schedule(expresion, async () => {
            this.logger.log("Ejecutando respaldo automático programado...");
            const resultado = await this.generarRespaldoSQL();
            if (resultado.success) {
                this.logger.log(`Respaldo automático actualizado en: ${resultado.path} (${resultado.sizeBytes} bytes)`);
            }
            else {
                this.logger.warn(`Respaldo automático fallido: ${resultado.error}`);
            }
        });
    }
};
exports.BackupService = BackupService;
exports.BackupService = BackupService = BackupService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], BackupService);
