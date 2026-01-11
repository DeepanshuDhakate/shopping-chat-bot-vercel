import { Injectable } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!);
}
