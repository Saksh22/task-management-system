import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestUser } from '@task-management-system/data';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): RequestUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);