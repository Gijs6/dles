import type { GameUi } from '#lib/ui/context.ts';
import gemeentle from './gemeentle/ui.ts';
import inwonerdle from './inwonerdle/ui.ts';
import reizigerdle from './reizigerdle/ui.ts';
import reistijdle from './reistijdle/ui.ts';
import unicodle from './unicodle/ui.ts';
import binasdle from './binasdle/ui.ts';

export const UI: Record<string, GameUi> = {
	gemeentle,
	inwonerdle,
	reizigerdle,
	reistijdle,
	unicodle,
	binasdle
};
