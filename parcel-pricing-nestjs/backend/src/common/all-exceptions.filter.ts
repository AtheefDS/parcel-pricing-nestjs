// This file turns errors into HTTP responses the frontend can understand.
import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
// Use the Express response type so TypeScript can check calls that send HTTP replies.
import { Response } from 'express';
import { FieldValidationException, INVALID_REQUEST_MESSAGE } from './validation';

// Send errors from any route to this filter.
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  // Keep a server logger for unexpected errors.
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    // Get the HTTP reply so this filter can set its status and body.
    const response = host.switchToHttp().getResponse<Response>();

    // Field errors come first because they are a specific kind of bad request.
    if (exception instanceof FieldValidationException) {
      return response.status(400).json(exception.fieldErrors);
    }

    // Send a general message when the request data is invalid.
    if (exception instanceof BadRequestException) {
      return response.status(400).json({ error: INVALID_REQUEST_MESSAGE });
    }

    // Keep the status code for other HTTP errors, such as a missing route.
    if (exception instanceof HttpException) {
      return response.status(exception.getStatus()).json({ error: exception.message });
    }

    // Record the unexpected error on the server for debugging.
    this.logger.error(exception);
    // Send a simple error message when the server cannot finish the request.
    return response.status(500).json({ error: 'Something went wrong' });
  }
}
