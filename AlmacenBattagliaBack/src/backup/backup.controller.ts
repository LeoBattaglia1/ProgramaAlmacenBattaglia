import { Controller, Get, Post } from "@nestjs/common";
import { BackupService } from "./backup.service";

@Controller("backup")
export class BackupController {
  constructor(private readonly backupService: BackupService) {}

  @Get("estado")
  estado() {
    return this.backupService.obtenerEstadoUnidad();
  }

  @Post("sql")
  async crearBackupSql() {
    return this.backupService.generarRespaldoSQL();
  }
}
