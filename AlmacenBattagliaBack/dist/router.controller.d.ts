import { FacturarVentaDto, RouterService } from './router.service';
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
    }>;
    findAllClientes(): Promise<any>;
    findClienteOne(id: string): Promise<any>;
    updateCliente(id: string, body: {
        Nombre?: string;
        [key: string]: any;
    }): Promise<any>;
    removeCliente(id: string): Promise<boolean>;
    createClienteMercaderia(clienteID: number, codigo: string, cantidad: number, fecha: Date | string): Promise<{
        id: any;
        ClienteID: number;
        codigo: string;
        fecha: string;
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
