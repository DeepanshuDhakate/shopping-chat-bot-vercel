import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    const connectionString = process.env.SUPABASE_SQL_URL;
    console.log('Supabase Connection String:', connectionString);
    return 'Hello World! deepanshu';
  }
}
