import { Controller, Get, Post, Body, Query, Param, UseGuards } from '@nestjs/common';
import { ArtigosService } from '../services/artigos.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';

@Controller('artigos')
@UseGuards(JwtAuthGuard)
export class ArtigosController {
  constructor(private readonly service: ArtigosService) {}

  @Get()
  findByEmpresa(@CurrentUser() user: any) {
    // Pegar empresaId do usuário logado - cada usuário só vê os artigos da sua empresa
    return this.service.findByEmpresa(user.empresaId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() data: any) {
    return this.service.create(data);
  }
}
