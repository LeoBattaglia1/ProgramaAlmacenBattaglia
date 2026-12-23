import { BackupService } from "./backup.service";
export declare class BackupController {
    private readonly backupService;
    constructor(backupService: BackupService);
    estado(): {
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
    crearBackupSql(): Promise<import("./backup.service").ResultadoBackup>;
}
