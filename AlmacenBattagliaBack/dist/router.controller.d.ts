import { FacturarVentaDto, RouterService } from "./router.service";
export declare class RouterController {
    private readonly routerService;
    constructor(routerService: RouterService);
    createMercaderia(body: {
        codigo: string;
        Nombre: string;
        Precio: number;
    }): Promise<{
        codigo: string;
        Nombre: string;
        Precio: number;
    }>;
    findAllMercaderia(nombreLike?: string, nombreNe?: string | string[]): Promise<any>;
    getMercaderiaByCodigo(codigo: string): Promise<any>;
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
        Telefono: string;
        Direccion: string;
    }>;
    findAllClientes(): Promise<any>;
    findClienteOne(id: string): Promise<any>;
    updateCliente(id: string, body: {
        Nombre?: string;
        [key: string]: any;
    }): Promise<any>;
    removeCliente(id: string): Promise<boolean>;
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
    findAllClienteMercaderia(): Promise<any>;
    getMercaderiasPorClienteID(clienteID: string): Promise<any>;
    getIdsClienteMercaderia(clienteID: string): Promise<number[]>;
    getIdsClienteMercaderiaPorClienteIDyCodigo(clienteID: string, codigo: string): Promise<number[]>;
    getRegistrosPorClienteIDyCodigo(clienteID: string, codigo: string): Promise<{
        id: number;
        cantidad: number;
    }[]>;
    eliminarTodosPorCliente(clienteID: string): Promise<{
        message: string;
    }>;
    removeByClienteIDAndCodigo(clienteID: string, codigo: string): Promise<void>;
    removeClienteMercaderia(id: string): Promise<boolean>;
    contarPorCliente(clienteID: string): Promise<{
        count: number;
    }>;
    getAjustesPendientesCliente(clienteID: string): Promise<any>;
    createClienteAjuste(body: {
        clienteId?: number;
        ClienteID?: number;
        tipo: "recargo" | "descuento";
        monto: number;
        motivo?: string;
        fecha?: string;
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
    aplicarTodosAjustesClientePut(clienteID: string): Promise<{
        ok: boolean;
        clienteId: number;
        actualizados: number;
    }>;
    aplicarTodosAjustesClientePatch(clienteID: string): Promise<{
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
    getCajaById(id: string): Promise<any>;
    getCajaByFecha(fecha: string): Promise<boolean>;
    actualizarEfectivo(fecha: string, body: {
        monto: number;
    }): Promise<{
        message: string;
        data: any;
    }>;
    actualizarFiado(fecha: string, body: {
        monto: number;
    }): Promise<{
        message: string;
        data: any;
    }>;
    actualizarCuentaDni(fecha: string, body: {
        monto: number;
    }): Promise<{
        message: string;
        data: any;
    }>;
    removeCaja(id: string): Promise<boolean>;
    facturar(body: FacturarVentaDto): Promise<{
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
        env: import("./router.service").ArcaEnv;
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
        env: import("./router.service").ArcaEnv;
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
    aplicarAjusteCliente(id: string): Promise<{
        ok: boolean;
        id: number;
        actualizados: number;
    }>;
}
