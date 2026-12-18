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
export declare class ArcaController {
    private readonly arcaService;
    constructor(arcaService: ArcaService);
    ultimoComprobante(ptoVta?: string, cbteTipo?: string): Promise<{
        ok: boolean;
        env: string;
        ptoVta: number;
        cbteTipo: number;
        ultimoComprobante: number;
    }>;
    facturar(body: FacturarArcaDto): Promise<{
        ok: boolean;
        resultado: any;
        cae: any;
        caeVto: any;
        ptoVta: number;
        cbteTipo: number;
        nroComprobante: number;
        observaciones: any[];
        errores: any[];
        error: any;
    }>;
}
