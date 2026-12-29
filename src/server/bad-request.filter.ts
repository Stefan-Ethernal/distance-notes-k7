import { type ArgumentsHost, BadRequestException, Catch, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';

/** Gives every 400, including the one for malformed JSON, the documented error body. */
@Catch(BadRequestException)
export class BadRequestFilter implements ExceptionFilter {
  catch(error: BadRequestException, host: ArgumentsHost) {
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(400)
      .json({ code: 'VALIDATION_ERROR', message: error.message });
  }
}
