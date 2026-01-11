import { Module } from '@nestjs/common';
import { SupabaseService } from './supabaseDB.service';

@Module({
  providers: [SupabaseService],
  exports: [SupabaseService],
})
export class SupabaseModule {}
