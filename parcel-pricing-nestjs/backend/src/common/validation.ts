import { BadRequestException, ValidationError, ValidationPipe } from '@nestjs/common';

export const INVALID_REQUEST_MESSAGE =
  'Invalid request data. Check category and numeric values.';

export class InvalidRequestDataException extends BadRequestException {
  constructor() {
    super(INVALID_REQUEST_MESSAGE);
  }
}

export class FieldValidationException extends BadRequestException {
  constructor(public readonly fieldErrors: Record<string, string>) {
    super('Validation failed');
  }
}

export function buildValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    transform: false,
    exceptionFactory: (errors: ValidationError[]) => {
      const fieldErrors: Record<string, string> = {};

      for (const error of errors) {
        const constraints = error.constraints ?? {};
        const requiredMessage = constraints.isDefined;
        const hasWrongType = 'isEnum' in constraints || 'isNumber' in constraints;

        // Missing fields also fail the type check. Give the required message priority.
        if (!('isDefined' in constraints) && hasWrongType) {
          return new InvalidRequestDataException();
        }

        const message = requiredMessage ?? Object.values(constraints)[0];
        if (message) {
          fieldErrors[error.property] = message;
        }
      }

      return new FieldValidationException(fieldErrors);
    },
  });
}
