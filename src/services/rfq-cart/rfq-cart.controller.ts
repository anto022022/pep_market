import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  Query,
} from "@nestjs/common";
import { RfqCartService } from "./rfq-cart.service";
import { CreateRfqCartDto } from "./dto/rfq-cart.dto";
import { TransformInterceptor } from "src/pipes/response-interceptor";
import { MongoId } from "src/interface/common";
import { CreateRfqCart, ListQuery, UpdateRfqCart } from "src/interface/rfq/rfqCart.interface";

@Controller("rfq-cart")
@UseInterceptors(TransformInterceptor)
export class RfqCartController {
  constructor(private readonly rfqCartService: RfqCartService) {}

  @Post("create/:_id")
  create(
    @Param() param: MongoId, 
    @Body() body: CreateRfqCart
  ) {
    console.log("body",body)
    return this.rfqCartService.create({ param, body });
  }



  @Patch("update/:_id")
  update(
    @Param() param: MongoId,
    @Body() body: UpdateRfqCart
  ){
    return this.rfqCartService.update({ param, body });
  }

  @Get("list/:_id")
  list(
    @Param() param: MongoId,
    @Query() query: ListQuery
  ) {
    return this.rfqCartService.list({ param, query });
  }
  

  @Get("count/:_id")
  count(
    @Param() param: MongoId,
  ) {
    return this.rfqCartService.count({ param });
  }
  
  @Delete(":_id")
  remove(@Param() param: MongoId) {
    return this.rfqCartService.remove({param});
  }
}
