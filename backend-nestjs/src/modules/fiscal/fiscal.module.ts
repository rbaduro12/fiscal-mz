import { Module, Logger } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IvaReportService } from './services/iva-report.service';
import { PdfGeneratorService } from './services/pdf-generator.service';
import { QRCodeService } from './services/qrcode.service';
import { EmissaoFiscalService } from './services/emissao-fiscal.service';
import { FacturaPdfService } from './services/factura-pdf.service';
import { IvaReportController } from './controllers/iva-report.controller';
import { EmissaoFiscalController } from './controllers/emissao-fiscal.controller';
import { DeclaracaoIVA } from './entities/declaracao-iva.entity';
import { Documento } from '../documentos/entities/documento.entity';
import { Empresa } from '../empresas/entities/empresa.entity';
import { Entidade } from '../entidades/entities/entidade.entity';
import { EmpresasService } from '../empresas/services/empresas.service';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DeclaracaoIVA, Documento, Empresa, Entidade, Entidade]),
    CommonModule,
  ],
  providers: [
    IvaReportService,
    PdfGeneratorService,
    QRCodeService,
    EmissaoFiscalService,
    FacturaPdfService,
    EmpresasService,
    Logger,
  ],
  controllers: [IvaReportController, EmissaoFiscalController],
  exports: [IvaReportService, PdfGeneratorService, QRCodeService, EmissaoFiscalService, FacturaPdfService],
})
export class FiscalModule {}
