/** Lleva la patente de la landing al onboarding sin ponerla en la URL. */
let draft = "";
export const setPlateDraft = (plate: string) => { draft = plate; };
export const getPlateDraft = () => draft;
