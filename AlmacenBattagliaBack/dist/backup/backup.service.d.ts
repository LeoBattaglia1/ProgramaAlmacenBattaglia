import { OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
export interface ResultadoBackup {
    success: boolean;
    path?: string;
    archivo?: string;
    sizeBytes?: number;
    timestamp?: string;
    error?: string;
}
export declare class BackupService implements OnModuleInit {
    private readonly configService;
    private readonly logger;
    private cronTask;
    constructor(configService: ConfigService);
    onModuleInit(): void;
    private encontrarUnidadPendrive;
    private obtenerRutaDestino;
    obtenerEstadoUnidad(): {
        usbDetectado: boolean;
        unidad: string;
        archivo: string;
        rutaDestino: string;
    } | {
        usbDetectado: boolean;
        unidad: null;
        archivo: string;
        rutaDestino?: undefined;
    };
    generarRespaldoSQL(): Promise<ResultadoBackup>;
    iniciarProgramadorDeRespaldos(): void;
}
