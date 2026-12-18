import { FacturarArcaDto } from "./arca.controller";
export declare class ArcaService {
    private readonly parser;
    private get env();
    private get cuit();
    private resolveCertPath;
    private getCachePath;
    private buildTraXml;
    private signTraCms;
    private getAuthTicket;
    private callWsfe;
    private extractSoapBody;
    obtenerUltimoComprobante(ptoVta: number, cbteTipo: number): Promise<number>;
    emitirComprobante(dto: FacturarArcaDto & Record<string, any>): Promise<{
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
