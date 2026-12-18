import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class AppController {
  @Get()
  getHealth() {
    return {
      status: 'ok',
      service: 'wah-erp-core-api',
      timestamp: new Date().toISOString(),
    };
  }
}
