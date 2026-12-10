// This file checks incoming data and prepares useful error messages.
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
    // Keep only the fields declared in the request class.
    whitelist: true,
    // Keep request values in their original types so the API can reject numeric strings.
    transform: false,
    // Choose the error to send when the parcel fails validation.
    exceptionFactory: (errors: ValidationError[]) => {
      // Start an empty list of messages indexed by input name.
      const fieldErrors: Record<string, string> = {};

      // Look at each field that failed validation.
      for (const error of errors) {
        // Read the failed rules and use an empty object if there are none.
        const constraints = error.constraints ?? {};
        // Look for the message that says this field was missing.
        const requiredMessage = constraints.isDefined;
        // Look for an unknown category or a value that is the wrong type.
        const hasWrongType = 'isEnum' in constraints || 'isNumber' in constraints;

        // Missing fields also fail the type check. Give the required message priority.
        if (!('isDefined' in constraints) && hasWrongType) {
          // Use the general request error for bad types or categories.
          return new InvalidRequestDataException();
        }

        // Prefer the missing-field message so the user knows what to enter.
        const message = requiredMessage ?? Object.values(constraints)[0];
        if (message) {
          // Save the message under the same name as the input.
          fieldErrors[error.property] = message;
        }
      }

      // Return the collected messages together so the user can correct the inputs.
      return new FieldValidationException(fieldErrors);
    },
  });
}
