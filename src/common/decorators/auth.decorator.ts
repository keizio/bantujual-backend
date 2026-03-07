import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { IAuthenticatedRequest } from '../interfaces/auth-request.interface';

export const Auth = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): IAuthenticatedRequest => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const request = ctx.switchToHttp().getRequest();
    return request as IAuthenticatedRequest;
  },
);
