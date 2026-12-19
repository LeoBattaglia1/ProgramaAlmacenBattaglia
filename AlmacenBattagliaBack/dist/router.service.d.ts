import { ConfigService } from "@nestjs/config";
import { ArcaService } from "./arca/arca.service";
export type ArcaEnv = "homo" | "prod";
export interface FacturarVentaDto {
    total: number;
    medioPago?: string;
    fecha?: string;
    clienteId?: number;
    cajaId?: number;
    ptoVta?: number;
    cbteTipo?: number;
    docTipo?: number;
    docNro?: string | number;
    importeNeto?: number;
    importeIva?: number;
}
export declare class RouterService {
    private readonly configService;
    private readonly arcaService;
    constructor(configService: ConfigService, arcaService: ArcaService);
    private getConnection;
    private obtenerFechaHoy;
    private normalizarFecha;
    private registrarEventoArca;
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
        Telefono?: string | null;
        Direccion?: string | null;
        [key: string]: any;
    }): Promise<{
        ClienteID: any;
        Nombre: string;
        Telefono: string;
        Direccion: string;
    }>;
    findAllClientes(): Promise<any>;
    findClienteOne(id: number): Promise<any>;
    updateCliente(id: number, body: {
        Nombre?: string;
        Telefono?: string | null;
        Direccion?: string | null;
        [key: string]: any;
    }): Promise<any>;
    removeCliente(id: number): Promise<boolean>;
    createClienteMercaderia(body: {
        ClienteID: number;
        codigo?: string | null;
        cantidad: number;
        fecha: Date | string;
        esLibre?: boolean;
        montoUnitario?: number;
        conceptoLibre?: string;
    }): Promise<{
        id: any;
        ClienteID: number;
        codigo: string | null;
        cantidad: number;
        fecha: string;
        esLibre: boolean;
        montoUnitario: number | null;
        conceptoLibre: string | null;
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
    getAjustesPendientesCliente(clienteID: number): Promise<any>;
    createClienteAjuste(body: {
        clienteId?: number;
        ClienteID?: number;
        tipo?: "credito_pendiente" | "pago_a_cuenta" | "ajuste" | "recargo" | "descuento";
        monto: number;
        motivo?: string;
        observacion?: string;
        fecha?: string;
        arcaComprobanteId?: number | null;
    }): Promise<{
        id: any;
        ClienteID: number;
        fecha: string;
        tipo: "credito_pendiente" | "pago_a_cuenta" | "ajuste";
        monto: number;
        estado: string;
        observacion: string | null;
        arca_comprobante_id: number | null;
    }>;
    aplicarTodosAjustesCliente(clienteID: number): Promise<{
        ok: boolean;
        clienteId: number;
        actualizados: number;
    }>;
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
        cae: string;
        env?: undefined;
        ptoVta?: undefined;
        cbteTipo?: undefined;
        numeroComprobante?: undefined;
        observaciones?: undefined;
        errores?: undefined;
        error?: undefined;
        vencimientoCae?: undefined;
    } | {
        ok: boolean;
        env: ArcaEnv;
        ptoVta: number;
        cbteTipo: number;
        numeroComprobante: number;
        observaciones: any[];
        errores: any[];
        error: any;
        modoPrueba?: undefined;
        comprobanteId?: undefined;
        cae?: undefined;
        vencimientoCae?: undefined;
    } | {
        ok: boolean;
        env: ArcaEnv;
        comprobanteId: any;
        ptoVta: number;
        cbteTipo: number;
        numeroComprobante: number;
        cae: string;
        vencimientoCae: string | null;
        observaciones: any[];
        errores: any[];
        error: null;
        modoPrueba?: undefined;
    } | {
        ok: boolean;
        error: any;
        modoPrueba?: undefined;
        comprobanteId?: undefined;
        cae?: undefined;
        env?: undefined;
        ptoVta?: undefined;
        cbteTipo?: undefined;
        numeroComprobante?: undefined;
        observaciones?: undefined;
        errores?: undefined;
        vencimientoCae?: undefined;
    }>;
    aplicarAjusteCliente(ajusteId: number): Promise<{
        ok: boolean;
        id: number;
        actualizados: number;
    }>;
}
