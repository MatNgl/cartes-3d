// L'adresse d'une photo de La roue et de Vue de haut. Elle porte l'empreinte du fichier (vite.config.js) : une photo refaite change d'adresse, et le téléphone ne montre jamais l'ancienne.
const EMPREINTES = typeof __PHOTOS__ === 'undefined' ? {} : __PHOTOS__;
/** nom : sans dossier ni extension, par exemple « ronde-caramel ». */
export const photo = (nom) => `${import.meta.env.BASE_URL}img/${nom}.webp${EMPREINTES[nom] ? `?v=${EMPREINTES[nom]}` : ''}`;
