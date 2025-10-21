import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

export interface Response<T> {
  statusCode: number;
  message: string;
  data: T;
}

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, Response<T>> {
  intercept(
    context: ExecutionContext,
    next: CallHandler
  ): Observable<Response<any>> {
    return next.handle().pipe(
      map((data) => {
        // console.log('data inter===--->', data?.result);
        const result = {
          statusCode: data.statusCode
            ? data.statusCode
            : context.switchToHttp().getResponse().statusCode,
          message: data.message,
          ...(data.error && { error: data.error }),
          ...(data.errorCode && { error: data.errorCode }),
          data: data.result,
        };
        return result;
      })
    );
  }
}
