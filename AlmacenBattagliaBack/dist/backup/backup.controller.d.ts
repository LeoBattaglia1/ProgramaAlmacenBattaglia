import { BackupService } from "./backup.service";
export declare class BackupController {
    private readonly backupService;
    constructor(backupService: BackupService);
    estado(): {
        usbDetectado: boolean;
        unidad: string | null;
        archivo: string;
    };
    crearBackupSql(): Promise<import("./backup.service").ResultadoBackup>;
}
