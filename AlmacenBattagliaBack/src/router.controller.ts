import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from "@nestjs/common";
import { FacturarVentaDto, RouterService } from "./router.service";

@Controller()
export class RouterController {
  constructor(private readonly routerService: RouterService) {}

  // --- MERCADERIA ---
  @Post("mercaderia")
  async createMercaderia(
    @Body() body: { codigo: string; Nombre: string; Precio: number },
  ) {
    return this.routerService.createMercaderia(body);
  }

  @Get("mercaderia")
  async findAllMercaderia(
    @Query("Nombre_like") nombreLike?: string,
    @Query("Nombre_ne") nombreNe?: string | string[],
  ) {
    return this.routerService.findAllMercaderia({
      Nombre_like: nombreLike,
      Nombre_ne: nombreNe,
    });
  }

  @Get("mercaderia/codigo/:codigo")
  async getMercaderiaByCodigo(@Param("codigo") codigo: string) {
    return this.routerService.findMercaderiaByCodigo(codigo);
  }

  @Put("mercaderia/:id")
  async updateMercaderia(
    @Param("id") id: string,
    @Body() body: { codigo?: string; Nombre?: string; Precio?: number },
  ) {
    return this.routerService.updateMercaderia(id, body);
  }

  @Delete("mercaderia/:id")
  async removeMercaderia(@Param("id") id: string): Promise<boolean> {
    return this.routerService.removeMercaderia(id);
  }

  // --- CLIENTES ---
  @Post("clientes")
  async createCliente(@Body() body: { Nombre: string; [key: string]: any }) {
    return this.routerService.createCliente(body);
  }

  @Get("clientes")
  async findAllClientes() {
    return this.routerService.findAllClientes();
  }

  @Get("clientes/:id")
  async findClienteOne(@Param("id") id: string) {
    return this.routerService.findClienteOne(+id);
  }

  @Put("clientes/:id")
  async updateCliente(
    @Param("id") id: string,
    @Body() body: { Nombre?: string; [key: string]: any },
  ) {
    return this.routerService.updateCliente(+id, body);
  }

  @Delete("clientes/:id")
  async removeCliente(@Param("id") id: string): Promise<boolean> {
    return this.routerService.removeCliente(+id);
  }

  // --- CLIENTE_MERCADERIA ---
  @Post("cliente_mercaderia")
  async createClienteMercaderia(
    @Body()
    body: {
      ClienteID: number;
      codigo?: string | null;
      cantidad: number;
      fecha: Date | string;
      esLibre?: boolean;
      montoUnitario?: number;
      conceptoLibre?: string;
    },
  ) {
    return this.routerService.createClienteMercaderia(body);
  }

  @Get("cliente_mercaderia")
  findAllClienteMercaderia() {
    return this.routerService.findAllClienteMercaderia();
  }

  @Get("cliente_mercaderia/mercaderias/:ClienteID")
  async getMercaderiasPorClienteID(@Param("ClienteID") clienteID: string) {
    return this.routerService.getMercaderiasPorClienteID(+clienteID);
  }

  @Get("cliente_mercaderia/:clienteID/ids")
  async getIdsClienteMercaderia(
    @Param("clienteID") clienteID: string,
  ): Promise<number[]> {
    return this.routerService.getIdsClienteMercaderiaPorClienteID(+clienteID);
  }

  @Get("cliente_mercaderia/:clienteID/mercaderias/:codigo/ids")
  async getIdsClienteMercaderiaPorClienteIDyCodigo(
    @Param("clienteID") clienteID: string,
    @Param("codigo") codigo: string,
  ): Promise<number[]> {
    return this.routerService.getIdsClienteMercaderiaPorClienteIDyCodigo(
      +clienteID,
      codigo,
    );
  }

  @Get("cliente_mercaderia/:clienteID/mercaderias/:codigo/detalles")
  async getRegistrosPorClienteIDyCodigo(
    @Param("clienteID") clienteID: string,
    @Param("codigo") codigo: string,
  ): Promise<{ id: number; cantidad: number }[]> {
    return this.routerService.getRegistrosPorClienteIDyCodigo(
      +clienteID,
      codigo,
    );
  }

  @Delete("cliente_mercaderia/eliminar/:clienteID")
  async eliminarTodosPorCliente(
    @Param("clienteID") clienteID: string,
  ): Promise<{ message: string }> {
    await this.routerService.removeAllByClienteID(+clienteID);
    return { message: "Todos los registros del cliente fueron eliminados" };
  }

  @Delete("cliente_mercaderia/:clienteID/mercaderias/:codigo")
  async removeByClienteIDAndCodigo(
    @Param("clienteID") clienteID: string,
    @Param("codigo") codigo: string,
  ): Promise<void> {
    await this.routerService.removeByClienteIDAndCodigo(+clienteID, codigo);
  }

  @Delete("cliente_mercaderia/:id")
  async removeClienteMercaderia(@Param("id") id: string) {
    return this.routerService.removeClienteMercaderia(+id);
  }

  @Get("cliente_mercaderia/count/:clienteID")
  async contarPorCliente(@Param("clienteID") clienteID: string) {
    const count =
      await this.routerService.contarRegistrosPorClienteID(+clienteID);
    return { count };
  }

  // --- CLIENTE_AJUSTES ---
  @Get("cliente_ajustes/:clienteID/pendiente")
  async getAjustesPendientesCliente(@Param("clienteID") clienteID: string) {
    return this.routerService.getAjustesPendientesCliente(+clienteID);
  }

  @Post("cliente_ajustes")
  async createClienteAjuste(
    @Body()
    body: {
      clienteId?: number;
      ClienteID?: number;
      tipo: "recargo" | "descuento";
      monto: number;
      motivo?: string;
      fecha?: string;
    },
  ) {
    return this.routerService.createClienteAjuste(body);
  }

  @Put("cliente_ajustes/:clienteID/aplicar-todos")
  async aplicarTodosAjustesClientePut(@Param("clienteID") clienteID: string) {
    return this.routerService.aplicarTodosAjustesCliente(+clienteID);
  }

  @Patch("cliente_ajustes/:clienteID/aplicar-todos")
  async aplicarTodosAjustesClientePatch(@Param("clienteID") clienteID: string) {
    return this.routerService.aplicarTodosAjustesCliente(+clienteID);
  }

  // --- CAJA ---
  @Post("caja")
  async createCaja(
    @Body()
    body: {
      fecha: string;
      efectivo?: number;
      cuenta_dni?: number;
      fiado?: number;
    },
  ) {
    return this.routerService.createCaja(body);
  }

  @Get("caja")
  async findAllCaja() {
    return this.routerService.findAllCaja();
  }

  @Get("caja/id/:id")
  async getCajaById(@Param("id") id: string) {
    return this.routerService.findCajaOne(+id);
  }

  @Get("caja/fecha/:fecha")
  async getCajaByFecha(@Param("fecha") fecha: string): Promise<boolean> {
    return this.routerService.findCajaByFecha(fecha);
  }

  @Put("caja/actualizar/efectivo/:fecha")
  async actualizarEfectivo(
    @Param("fecha") fecha: string,
    @Body() body: { monto: number },
  ) {
    return this.routerService.actualizarEfectivo(fecha, body.monto);
  }

  @Put("caja/actualizar/fiado/:fecha")
  async actualizarFiado(
    @Param("fecha") fecha: string,
    @Body() body: { monto: number },
  ) {
    return this.routerService.actualizarFiado(fecha, body.monto);
  }

  @Put("caja/actualizar/cuentaDni/:fecha")
  async actualizarCuentaDni(
    @Param("fecha") fecha: string,
    @Body() body: { monto: number },
  ) {
    return this.routerService.actualizarCuentaDni(fecha, body.monto);
  }

  @Delete("caja/:id")
  async removeCaja(@Param("id") id: string): Promise<boolean> {
    return this.routerService.removeCaja(+id);
  }

  // --- ARCA ---
  @Post("arca/facturar")
  async facturar(@Body() body: FacturarVentaDto) {
    return this.routerService.facturarVenta(body);
  }

  @Patch("cliente_ajustes/:id/aplicar")
  aplicarAjusteCliente(@Param("id") id: string) {
    return this.routerService.aplicarAjusteCliente(Number(id));
  }
}
