// La cuisine de la page : <html data-cuisine="galette">, sinon l'italienne. Les deux partagent tout le code ; seuls changent la carte, les styles et la vaisselle.
export const CUISINE = globalThis.document?.documentElement.dataset.cuisine ?? 'italien';
