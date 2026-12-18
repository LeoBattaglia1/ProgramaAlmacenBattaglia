import { OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
export interface ResultadoBackup {
    success: boolean;
    path?: string;
    archivo?: string;
    unidad?: string;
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
    generarRespaldoSQL(): Promise<ResultadoBackup>;
    iniciarProgramadorDeRespaldos(): void;
    obtenerEstadoUnidad(): {
        usbDetectado: boolean;
        unidad: string | null;
        archivo: string;
    };
}
