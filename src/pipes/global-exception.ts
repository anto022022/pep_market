import { Catch, ArgumentsHost, ExceptionFilter } from "@nestjs/common";
import { Observable, throwError } from "rxjs";

@Catch(Error)
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    if (exception.name === "ValidationError") {
      const message = Object.values(exception.errors)
        .map((err: any) => err.message)
        .join(", ");

      return throwError(() => ({
        statusCode: 400,
        message: "Invalid payload! Missing or incorrect data",
        error: exception?.message,
        errorCode: 200001,
      }));
    }
    let errorRes = {
      statusCode: exception?.error?.statusCode
        ? exception.error.statusCode
        : 400,
      message: exception?.error?.message
        ? exception?.error?.message
        : exception?.message
          ? exception.message
          : "Invalid payload! Missing or incorrect data",
      error: exception?.error?.error
        ? exception?.error?.error
        : exception?.stack
          ? exception.stack
          : JSON.stringify(exception),
      errorCode: exception?.error?.errorCode
        ? exception?.error?.errorCode
        : 200002,
    };

    return throwError(() => errorRes);
    //   return throwError(() => ({
    //     statusCode: exception?.error?.statusCode
    //       ? exception.error.statusCode
    //       : 400,
    //     message: exception?.error?.message
    //       ? exception?.error?.message
    //       : "Invalid payload! Missing or incorrect data",
    //     error: exception?.error?.error
    //       ? exception?.error?.error
    //       : JSON.stringify(exception),
    //     errorCode: exception?.error?.errorCode
    //       ? exception?.error?.errorCode
    //       : 200002,
    //   }));
    // }
  }
}
