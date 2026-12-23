import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Post,
} from "@nestjs/common";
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
    const resultado = await this.backupService.generarRespaldoSQL();
    if (!resultado.success) {
      throw new HttpException(resultado, HttpStatus.INTERNAL_SERVER_ERROR);
    }
    return resultado;
  }
}
