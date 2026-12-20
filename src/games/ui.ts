import type { GameUi } from '#lib/ui/context.ts';
import gemeentle from './gemeentle/ui.ts';
import bevolkle from './bevolkle/ui.ts';
import reizigersle from './reizigersle/ui.ts';
import reistijdle from './reistijdle/ui.ts';
import unicodle from './unicodle/ui.ts';
import binasle from './binasle/ui.ts';

export const UI: Record<string, GameUi> = {
	gemeentle,
	bevolkle,
	reizigersle,
	reistijdle,
	unicodle,
	binasle
};
