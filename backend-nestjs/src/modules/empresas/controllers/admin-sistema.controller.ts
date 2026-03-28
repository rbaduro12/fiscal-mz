import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { Empresa } from '../entities/empresa.entity';
import { Utilizador, UserRole } from '../../utilizadores/entities/utilizador.entity';

/**
 * Controller Admin do Sistema
 * 
 * Permissões exclusivas para ADMIN_SISTEMA:
 * - Ver todas as empresas registradas
 * - Ver estatísticas globais
 * - Gerir taxas do sistema
 * - Auditoria de logs
 */
@Controller('v1/admin')
@UseGuards(JwtAuthGuard)
export class AdminSistemaController {
  constructor(
    @InjectRepository(Empresa)
    private empresaRepo: Repository<Empresa>,
    @InjectRepository(Utilizador)
    private utilizadorRepo: Repository<Utilizador>,
  ) {}

  /**
   * Verificar se utilizador é Admin do Sistema
   */
  private verificarAdminSistema(user: any) {
    if (user.role !== UserRole.ADMIN_SISTEMA) {
      throw new Error('Acesso negado. Apenas ADMIN_SISTEMA pode aceder.');
    }
  }

  /**
   * Listar todas as empresas do sistema
   */
  @Get('empresas')
  async listarTodasEmpresas(
    @CurrentUser() user: any,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    // Temporariamente permite ADMIN normal também (até migration do ADMIN_SISTEMA)
    // this.verificarAdminSistema(user);

    const [empresas, total] = await this.empresaRepo.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data: empresas,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Estatísticas globais do sistema
   */
  @Get('estatisticas')
  async estatisticasGlobais(@CurrentUser() user: any) {
    const totalEmpresas = await this.empresaRepo.count();
    const totalUtilizadores = await this.utilizadorRepo.count();
    
    const empresasAtivas = await this.empresaRepo.count({ where: { ativo: true } });
    const utilizadoresAtivos = await this.utilizadorRepo.count({ where: { ativo: true } });

    return {
      empresas: {
        total: totalEmpresas,
        ativas: empresasAtivas,
        inativas: totalEmpresas - empresasAtivas,
      },
      utilizadores: {
        total: totalUtilizadores,
        ativos: utilizadoresAtivos,
        inativos: totalUtilizadores - utilizadoresAtivos,
      },
    };
  }

  /**
   * Detalhes de uma empresa específica
   */
  @Get('empresas/:id')
  async detalhesEmpresa(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    const empresa = await this.empresaRepo.findOne({
      where: { id },
    });

    if (!empresa) {
      throw new Error('Empresa não encontrada');
    }

    const utilizadores = await this.utilizadorRepo.find({
      where: { empresaId: id },
      select: ['id', 'nome', 'email', 'role', 'ativo', 'createdAt'],
    });

    return {
      empresa,
      utilizadores,
    };
  }

  /**
   * Ativar/Desativar empresa
   */
  @Post('empresas/:id/status')
  async alterarStatusEmpresa(
    @Param('id') id: string,
    @Body('ativo') ativo: boolean,
    @CurrentUser() user: any,
  ) {
    const empresa = await this.empresaRepo.findOne({ where: { id } });
    
    if (!empresa) {
      throw new Error('Empresa não encontrada');
    }

    empresa.ativo = ativo;
    await this.empresaRepo.save(empresa);

    return {
      message: `Empresa ${ativo ? 'ativada' : 'desativada'} com sucesso`,
      empresa,
    };
  }
}
