import gemeentenJson from '#data/gemeenten.json';
import stationsJson from '#data/stations.json';

export interface Gemeente {
	name: string;
	code: string;
	provincie?: string;
	inwoners?: number;
	oppervlakte?: number;
	burgemeester?: string;
	vlag?: string;
	wapen?: string;
	kaart?: string;
	buren?: string[];
}

export interface Station {
	code: string;
	name: string;
	lat: number;
	lon: number;
	reizigers: number;
	class: number;
}

export const gemeenten: Gemeente[] = Object.entries(
	gemeentenJson as Record<string, Omit<Gemeente, 'name'>>
).map(([name, info]) => ({ name, ...info }));

export const stations: Station[] = stationsJson.stations;
