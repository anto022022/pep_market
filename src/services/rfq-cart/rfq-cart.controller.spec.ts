import { Test, TestingModule } from '@nestjs/testing';
import { RfqCartController } from './rfq-cart.controller';
import { RfqCartService } from './rfq-cart.service';

describe('RfqCartController', () => {
  let controller: RfqCartController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RfqCartController],
      providers: [RfqCartService],
    }).compile();

    controller = module.get<RfqCartController>(RfqCartController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
