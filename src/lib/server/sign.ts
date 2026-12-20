import { createHmac, timingSafeEqual } from 'node:crypto';

export function sign(secret: string, ...parts: string[]): string {
	return createHmac('sha256', secret).update(parts.join('\n')).digest('base64url').slice(0, 16);
}

export function verify(secret: string, token: string | null, ...parts: string[]): boolean {
	if (!token) return false;
	const expected = Buffer.from(sign(secret, ...parts));
	const given = Buffer.from(token);
	return expected.length === given.length && timingSafeEqual(expected, given);
}
