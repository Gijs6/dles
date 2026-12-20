const KEY = 'dle:settings';

function read(): Record<string, boolean> {
	try {
		return JSON.parse(localStorage.getItem(KEY) ?? '{}');
	} catch {
		return {};
	}
}

class Settings {
	extraNames = $state(true);

	load() {
		this.extraNames = read().extraNames ?? true;
	}

	set(extraNames: boolean) {
		this.extraNames = extraNames;
		try {
			localStorage.setItem(KEY, JSON.stringify({ ...read(), extraNames }));
		} catch {}
	}
}

export const settings = new Settings();
