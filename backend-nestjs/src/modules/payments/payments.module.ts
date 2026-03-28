import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pagamento } from './entities/pagamento.entity';
import { PagamentosService } from './services/pagamentos.service';
import { PagamentosController } from './controllers/pagamentos.controller';
import { MpesaGateway } from './gateways/mpesa.gateway';
import { EmolaGateway } from './gateways/emola.gateway';
import { MobilePaymentService } from './services/mobile-payment.service';
import { WebhookController } from './controllers/webhook.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Pagamento])],
  providers: [
    PagamentosService,
    MpesaGateway,
    EmolaGateway,
    MobilePaymentService,
  ],
  controllers: [PagamentosController, WebhookController],
  exports: [PagamentosService, MobilePaymentService, MpesaGateway, EmolaGateway],
})
export class PaymentsModule {}
