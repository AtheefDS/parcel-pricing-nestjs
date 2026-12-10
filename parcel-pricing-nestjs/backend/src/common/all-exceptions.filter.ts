import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { FieldValidationException, INVALID_REQUEST_MESSAGE } from './validation';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    // Field errors come first because they are a specific kind of bad request.
    if (exception instanceof FieldValidationException) {
      return response.status(400).json(exception.fieldErrors);
    }

    if (exception instanceof BadRequestException) {
      return response.status(400).json({ error: INVALID_REQUEST_MESSAGE });
    }

    if (exception instanceof HttpException) {
      return response.status(exception.getStatus()).json({ error: exception.message });
    }

    this.logger.error(exception);
    return response.status(500).json({ error: 'Something went wrong' });
  }
}
