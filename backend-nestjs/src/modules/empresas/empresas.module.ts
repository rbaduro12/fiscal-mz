import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Empresa } from './entities/empresa.entity';
import { Utilizador } from '../utilizadores/entities/utilizador.entity';
import { EmpresasService } from './services/empresas.service';
import { EmpresasController } from './controllers/empresas.controller';
import { AdminSistemaController } from './controllers/admin-sistema.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Empresa, Utilizador])],
  providers: [EmpresasService],
  controllers: [EmpresasController, AdminSistemaController],
  exports: [EmpresasService],
})
export class EmpresasModule {}
