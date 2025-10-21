import { Module } from "@nestjs/common";
import { ReviewsController } from "./reviews.controller";
import { ReviewsService } from "./reviews.service";
import { MongooseModule } from "@nestjs/mongoose";
import { Review, ReviewSchema } from "src/schema/review/reviewSchema";
import {
  LiveProduct,
  LiveProductSchema,
} from "src/schema/liveProduct/liveProduct.schema";
import { User, UserSchema } from "src/schema/user.schema";
import { JwtModule } from "@nestjs/jwt";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: Review.name, schema: ReviewSchema },
        { name: LiveProduct.name, schema: LiveProductSchema },
        { name: User.name, schema: UserSchema },
      ],
      "app"
    ),
    JwtModule.register({
      secret: process.env.CLIENT_ID_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [ReviewsController],
  providers: [ReviewsService],
})
export class ReviewsModule {}
