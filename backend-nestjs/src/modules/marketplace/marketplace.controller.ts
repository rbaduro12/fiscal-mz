import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MarketplaceService } from './services/marketplace.service';

@ApiTags('Marketplace')
@Controller('marketplace')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MarketplaceController {
  constructor(private readonly marketplaceService: MarketplaceService) {}

  @Get('empresas')
  @ApiOperation({ summary: 'Listar todas as empresas disponíveis no marketplace B2B' })
  async listarEmpresas(@Query('categoria') categoria?: string) {
    return this.marketplaceService.listarEmpresas(categoria);
  }

  @Get('categorias')
  @ApiOperation({ summary: 'Listar todas as categorias em que as empresas atuam' })
  async listarCategorias() {
    return this.marketplaceService.listarCategorias();
  }

  @Get('empresas/:empresaId/catalogo')
  @ApiOperation({ summary: 'Consultar o catálogo público de produtos/serviços de um fornecedor' })
  async obterCatalogo(@Param('empresaId') empresaId: string) {
    return this.marketplaceService.obterCatalogo(empresaId);
  }
}
