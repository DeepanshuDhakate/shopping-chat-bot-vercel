import { Injectable } from '@nestjs/common';
import { SupabaseService } from 'src/supabaseDB/supabaseDB.service';

@Injectable()
export class ProductsService {
  constructor(private readonly supabase: SupabaseService) {}

  async getByBudget(budget: number): Promise<any[]> {
    const { data, error } = await this.supabase.supabase
      .from('products')
      .select('*')
      .lte('price', budget)
      .order('price', { ascending: true });
    if (error) {
      console.error('Supabase getByBudget error', error);
      return [];
    }
    return data ?? [];
  }

  async getByBrandAndBudget(brand: string, budget?: number): Promise<any[]> {
    let query = this.supabase.supabase
      .from('products')
      .select('*')
      .ilike('brand', brand);
    if (budget != null) query = query.lte('price', budget);
    const { data, error } = await query;
    if (error) {
      console.error('Supabase getByBrandAndBudget error', error);
      return [];
    }
    return data ?? [];
  }

  async getByIds(ids: string[]): Promise<any[]> {
    // Accept ids that are either id or name
    const { data, error } = await this.supabase.supabase
      .from('products')
      .select('*')
      .in('id', ids);
    if (error) {
      console.error('Supabase getByIds error', error);
      return [];
    }
    // If empty, try matching by name
    if (!data || data.length === 0) {
      const { data: byName, error: e2 } = await this.supabase.supabase
        .from('products')
        .select('*')
        .in('name', ids);
      if (e2) {
        console.error('Supabase getByIds byName error', e2);
        return [];
      }
      return byName ?? [];
    }
    return data ?? [];
  }

  async search(queryStr: string): Promise<any[]> {
    const q = `%${queryStr}%`;
    const { data, error } = await this.supabase.supabase
      .from('products')
      .select('*')
      .or(`name.ilike.${q},brand.ilike.${q}`)
      .limit(10);
    if (error) {
      console.error('Supabase search error', error);
      return [];
    }
    return data ?? [];
  }

  async getById(id: string) {
    const { data, error } = await this.supabase.supabase
      .from('products')
      .select('*')
      .or(`id.eq.${id},name.eq.${id}`)
      .limit(1);
    if (error) {
      console.error('Supabase getById error', error);
      return null;
    }
    return (data && data[0]) ?? null;
  }

  async getByNames(names: string[]): Promise<any[]> {
    if (!names?.length) return [];
    const cleanNames = [...new Set(names.map((n) => n.trim()))];

    const orConditions = cleanNames
      .map((name) => `model.ilike.%${name}%`)
      .join(',');

    const { data, error } = await this.supabase.supabase
      .from('products')
      .select('*')
      .or(orConditions)
      .order('rating', { ascending: false });

    if (error) {
      console.error('Supabase getByNames error', error);
      return [];
    }

    return data ?? [];
  }
}
