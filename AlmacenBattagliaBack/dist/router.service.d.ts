import { ConfigService } from "@nestjs/config";
export interface FacturarVentaDto {
    total: number;
    medioPago?: string;
    fecha?: string;
}
export declare class RouterService {
    private readonly configService;
    private readonly MODO_PRUEBA_SIN_ARCA;
    constructor(configService: ConfigService);
    private getConnection;
    private obtenerFechaHoy;
    private normalizarFecha;
    createMercaderia(body: {
        codigo: string;
        Nombre: string;
        Precio: number;
    }): Promise<{
        codigo: string;
        Nombre: string;
        Precio: number;
    }>;
    findAllMercaderia(filtros?: {
        Nombre_like?: string;
        Nombre_ne?: string | string[];
    }): Promise<any>;
    findMercaderiaByCodigo(codigo: string): Promise<any>;
    updateMercaderia(id: string, body: {
        codigo?: string;
        Nombre?: string;
        Precio?: number;
    }): Promise<{
        codigo: any;
        Nombre: any;
        Precio: any;
    }>;
    removeMercaderia(id: string): Promise<boolean>;
    createCliente(body: {
        Nombre: string;
        [key: string]: any;
    }): Promise<{
        ClienteID: any;
        Nombre: string;
    }>;
    findAllClientes(): Promise<any>;
    findClienteOne(id: number): Promise<any>;
    updateCliente(id: number, body: {
        Nombre?: string;
        [key: string]: any;
    }): Promise<any>;
    removeCliente(id: number): Promise<boolean>;
    createClienteMercaderia(clienteID: number, codigo: string, _cantidad: number, fecha: Date | string): Promise<{
        id: any;
        ClienteID: number;
        codigo: string;
        fecha: string;
    }>;
    getMercaderiasPorClienteID(clienteID: number): Promise<any>;
    getRegistrosPorClienteIDyCodigo(clienteID: number, codigo: string): Promise<{
        id: number;
        cantidad: number;
    }[]>;
    findAllClienteMercaderia(): Promise<any>;
    getIdsClienteMercaderiaPorClienteID(clienteID: number): Promise<number[]>;
    getIdsClienteMercaderiaPorClienteIDyCodigo(clienteID: number, codigo: string): Promise<number[]>;
    contarRegistrosPorClienteID(clienteID: number): Promise<number>;
    removeClienteMercaderia(id: number): Promise<boolean>;
    removeByClienteIDAndCodigo(clienteID: number, codigo: string): Promise<void>;
    removeAllByClienteID(clienteID: number): Promise<void>;
    createCaja(body: {
        fecha: string;
        efectivo?: number;
        cuenta_dni?: number;
        fiado?: number;
    }): Promise<{
        id: any;
        fecha: string;
        efectivo: number;
        cuenta_dni: number;
        fiado: number;
    }>;
    findAllCaja(): Promise<any>;
    findCajaOne(id: number): Promise<any>;
    findCajaByFecha(fecha: string): Promise<boolean>;
    private sumarColumnaCaja;
    actualizarEfectivo(fecha: string, monto: number): Promise<{
        message: string;
        data: any;
    }>;
    actualizarFiado(fecha: string, monto: number): Promise<{
        message: string;
        data: any;
    }>;
    actualizarCuentaDni(fecha: string, monto: number): Promise<{
        message: string;
        data: any;
    }>;
    removeCaja(id: number): Promise<boolean>;
    facturarVenta(dto: FacturarVentaDto): Promise<{
        ok: boolean;
        modoPrueba: boolean;
        comprobanteId: any;
        numeroComprobante: any;
        cae: string;
        error?: undefined;
    } | {
        ok: boolean;
        comprobanteId: any;
        error: string;
        modoPrueba?: undefined;
        numeroComprobante?: undefined;
        cae?: undefined;
    } | {
        ok: boolean;
        error: any;
        modoPrueba?: undefined;
        comprobanteId?: undefined;
        numeroComprobante?: undefined;
        cae?: undefined;
    }>;
}
