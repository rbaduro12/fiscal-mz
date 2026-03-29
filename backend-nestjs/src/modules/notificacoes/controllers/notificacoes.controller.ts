import { Controller, Get, Post, Param, Query, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { NotificacoesService } from '../services/notificacoes.service';

@UseGuards(JwtAuthGuard)
@Controller('notificacoes')
export class NotificacoesController {
  constructor(private readonly service: NotificacoesService) {}

  @Get()
  findByEmpresa(@Query('empresaId') empresaId: string) {
    return this.service.findByEmpresa(empresaId);
  }

  @Get('nao-lidas')
  findNaoLidas(@Query('empresaId') empresaId: string) {
    return this.service.findNaoLidas(empresaId);
  }

  @Post('marcar-todas-lidas')
  marcarTodasComoLidas(@Req() req: any) {
    const empresaId = req.user.empresaId;
    return this.service.marcarTodasComoLidas(empresaId);
  }

  @Post(':id/lida')
  marcarComoLida(@Param('id') id: string) {
    return this.service.marcarComoLida(id);
  }
}
