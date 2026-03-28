import { Controller, Post, Body, Headers, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { PagamentosService } from '../services/pagamentos.service';

@Controller('webhooks')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(private readonly pagamentosService: PagamentosService) {}

  @Post('mpesa')
  @HttpCode(HttpStatus.OK)
  async handleMpesaWebhook(
    @Body() payload: any,
    @Headers('Authorization') authHeader: string,
  ) {
    this.logger.log('Recebido webhook M-Pesa');
    // Em produção deveríamos validar o signature/authHeader.
    await this.pagamentosService.processWebhook('MPESA', payload);
    return { success: true };
  }

  @Post('emola')
  @HttpCode(HttpStatus.OK)
  async handleEmolaWebhook(@Body() payload: any) {
    this.logger.log('Recebido webhook eMola');
    await this.pagamentosService.processWebhook('EMOLA', payload);
    return { success: true };
  }
}
