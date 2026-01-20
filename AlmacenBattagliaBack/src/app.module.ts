import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config'; // Importamos las herramientas de configuración
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MercaderiaModule } from './mercaderia/mercaderia.module';
import { ClientesModule } from './clientes/clientes.module';
import { ClienteMercaderiaModule } from './cliente_mercaderia/cliente_mercaderia.module';
import { CajaModule } from './caja/caja.module';

@Module({
  imports: [
    // Configuramos el módulo para leer el archivo .env
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Configuramos la base de datos de forma asíncrona para esperar los datos del .env
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        // Aquí ocurre la magia: busca DB_HOST en el .env, si no existe usa 'localhost'
        host: configService.get<string>('DB_HOST') || 'localhost',
        port: configService.get<number>('DB_PORT') || 3306,
        username: configService.get<string>('DB_USER') || 'root',
        password: configService.get<string>('DB_PASSWORD') || 'Criticrew10',
        database: configService.get<string>('DB_NAME') || 'despensaelmandadito',
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: false,
      }),
    }),

    MercaderiaModule,
    ClientesModule,
    ClienteMercaderiaModule,
    CajaModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
