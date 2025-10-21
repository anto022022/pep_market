import { Test, TestingModule } from '@nestjs/testing';
import { RfqCartService } from './rfq-cart.service';

describe('RfqCartService', () => {
  let service: RfqCartService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RfqCartService],
    }).compile();

    service = module.get<RfqCartService>(RfqCartService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
