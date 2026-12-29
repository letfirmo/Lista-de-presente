import { NextResponse } from 'next/server';

import { DomainError, toErrorResponse } from '@/server/errors';
import { checkRateLimit, getClientIp } from '@/server/rate-limit';
import { pixService } from '@/server/services/pix.service';

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit(`pix:${clientIp}`, 30, 60_000);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: {
            code: 'RATE_LIMITED',
            message: 'Muitas tentativas em sequência. Aguarde alguns segundos e tente novamente.',
          },
        },
        {
          status: 429,
          headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
        }
      );
    }

    const body: unknown = await request.json().catch(() => {
      throw new DomainError(
        'INVALID_JSON',
        'Corpo da requisição inválido.',
        400
      );
    });

    const payload = await pixService.generatePixPayloadForGift(body);
    return NextResponse.json(payload, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
