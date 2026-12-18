import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { ArcaService } from "./arca.service";

export interface FacturarArcaDto {
  importeTotal: number;
  importeNeto?: number;
  importeIva?: number;
  docTipo?: number;
  docNro?: number;
  concepto?: number;
  cbteTipo?: number;
  ptoVta?: number;
}

@Controller("arca")
export class ArcaController {
  constructor(private readonly arcaService: ArcaService) {}

  @Get("ultimo-comprobante")
  async ultimoComprobante(
    @Query("ptoVta") ptoVta?: string,
    @Query("cbteTipo") cbteTipo?: string,
  ) {
    const pv = ptoVta ? Number(ptoVta) : Number(process.env.ARCA_PTO_VTA || 6);
    const tipo = cbteTipo
      ? Number(cbteTipo)
      : Number(process.env.ARCA_TIPO_CBTE || 6);

    const nro = await this.arcaService.obtenerUltimoComprobante(pv, tipo);
    return {
      ok: true,
      env: process.env.ARCA_ENV || "homo",
      ptoVta: pv,
      cbteTipo: tipo,
      ultimoComprobante: nro,
    };
  }

  @Post("facturar")
  async facturar(@Body() body: FacturarArcaDto) {
    const resultado = await this.arcaService.emitirComprobante(body);
    return {
      ...resultado,
      ok: resultado?.ok ?? true,
    };
  }
}
