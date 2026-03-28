import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventStoreService } from './services/event-store.service';
import { EventStore } from '../cotacoes/entities/event-store.entity';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([EventStore])],
  providers: [EventStoreService],
  exports: [EventStoreService],
})
export class CommonModule {}
