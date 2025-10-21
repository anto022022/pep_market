import {
  Injectable,
  HttpException,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ClientProxy, RpcException, TcpStatus } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class MicroserviceTransporter {
  [x: string]: any;
  async sendRequest<T>(
    client: ClientProxy,
    pattern: any,
    payload?: any,
  ): Promise<T> {
    const result$: Observable<T> = client.send(pattern, payload ?? '');
    // const status$: any = client.status.subscribe((status: TcpStatus) => {
    //   console.log(client, 'microservices status ==>', status);
    // });

    try {
      const result = await firstValueFrom(result$);
      return result;
    } catch (error) {
      console.log('error in gateway--', error);
      console.log('error in gateway msg--', error.message);

      throw this.getHttpException(
        error?.statusCode ?? 500,
        error?.message ?? 'Something went wrong',
        error?.error
          ? error.error
          : 'Unexpected error , a possible socket connection lost',
        error?.errorCode ?? 999999,
      );
    }
  }

  private getHttpException(
    statusCode: number,
    message: string,
    error: string,
    errorCode: number,
  ) {
    switch (statusCode) {
      case 400:
        return new BadRequestException({
          statusCode,
          message,
          error,
          errorCode,
        });
      case 401:
        return new UnauthorizedException({
          statusCode,
          message,
          error,
          errorCode,
        });
      case 403:
        return new ForbiddenException({
          statusCode,
          message,
          error,
          errorCode,
        });
      case 404:
        return new NotFoundException({ statusCode, message, error });
      default:
        return new HttpException(
          { statusCode, message, error, errorCode },
          statusCode,
        );
    }
  }
}
