import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { ConfigService } from "src/config/config.service";
import { User } from "src/schema/user.schema";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private config: ConfigService,
    @InjectModel(User.name, "app") private readonly userModel: Model<User>
  ) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // console.log("context====>", context);

    const request = context.switchToHttp().getRequest();

    const token = request.headers["usersession"]; // Extract token from authSession header
    // console.log("token------>", token);
    if (!token) {
      throw new UnauthorizedException({
        message: "Profile is not verified. Please continue to verify",
        statusCode: 401,
        error: "Token verification failed",
        errorCode: 1002,
      });
    }
    let decodedVal = await this.jwtService
      .verifyAsync(token, {
        secret: this.config.envConfig.clientIdSecret,
      })
      .then((decoded) => decoded)
      .catch((error) => {
        throw new UnauthorizedException({
          message: "Invalid or expired token",
          statusCode: 401,
          error: error,
          errorCode: 1002, // Custom error code for invalid token
        });
      });

    const currentTime = Math.floor(Date.now() / 1000); // Current time in seconds
    if (decodedVal.exp && decodedVal.exp < currentTime) {
      throw new UnauthorizedException({
        message: "Token has expired",
        statusCode: 401,
        error: "Token has expired",
        errorCode: 1006, // Custom error code for expired token
      });
    }
    // console.log("decodedVal", decodedVal);
    const userQuery: any = { _id: decodedVal.userId };
    const userExists = await this.userModel.findById(userQuery);
    if (!userExists) {
      throw new UnauthorizedException({
        message: "No such user found",
        statusCode: 401,
        error: "No such user found",
        errorCode: 1006,
      });
    }
    const userData =
      userExists && typeof userExists === "object" && userExists.toObject
        ? userExists.toObject()
        : userExists;
    if (!userData) {
      throw new UnauthorizedException({
        message: "No such user found",
        statusCode: 401,
        error: "No such user found",
        errorCode: 1006,
      });
    }

    if (userData.isDeleted) {
      throw new UnauthorizedException({
        message: "User is Deleted",
        statusCode: 401,
        error: "User is Deleted",
        errorCode: 1006,
      });
    }

    request.user = userExists as User;
    return true;
  }
}
