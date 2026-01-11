import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { SupabaseModule } from '../supabaseDB/supabaseDB.module';

@Module({
  imports: [SupabaseModule],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
