"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const config_1 = require("@nestjs/config"); // Importamos las herramientas de configuración
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const mercaderia_module_1 = require("./mercaderia/mercaderia.module");
const clientes_module_1 = require("./clientes/clientes.module");
const cliente_mercaderia_module_1 = require("./cliente_mercaderia/cliente_mercaderia.module");
const caja_module_1 = require("./caja/caja.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            // Configuramos el módulo para leer el archivo .env
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            // Configuramos la base de datos de forma asíncrona para esperar los datos del .env
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (configService) => ({
                    type: 'mysql',
                    // Aquí ocurre la magia: busca DB_HOST en el .env, si no existe usa 'localhost'
                    host: configService.get('DB_HOST') || 'localhost',
                    port: configService.get('DB_PORT') || 3306,
                    username: configService.get('DB_USER') || 'root',
                    password: configService.get('DB_PASSWORD') || 'Criticrew10',
                    database: configService.get('DB_NAME') || 'despensaelmandadito',
                    entities: [__dirname + '/**/*.entity{.ts,.js}'],
                    synchronize: false,
                }),
            }),
            mercaderia_module_1.MercaderiaModule,
            clientes_module_1.ClientesModule,
            cliente_mercaderia_module_1.ClienteMercaderiaModule,
            caja_module_1.CajaModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
