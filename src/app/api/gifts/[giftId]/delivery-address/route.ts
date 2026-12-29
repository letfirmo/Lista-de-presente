import { NextResponse } from 'next/server';

import { DomainError, toErrorResponse } from '@/server/errors';
import { checkRateLimit, getClientIp } from '@/server/rate-limit';
import { deliveryAddressService } from '@/server/services/delivery-address.service';

export async function POST(
  request: Request,
  context: { params: Promise<{ giftId: string }> }
) {
  try {
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit(`address:${clientIp}`, 20, 60_000);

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

    const { giftId } = await context.params;
    const body: unknown = await request.json().catch(() => {
      throw new DomainError(
        'INVALID_JSON',
        'Corpo da requisição inválido.',
        400
      );
    });

    const address = await deliveryAddressService.revealDeliveryAddressForGift(
      giftId,
      body
    );

    return NextResponse.json(address, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
