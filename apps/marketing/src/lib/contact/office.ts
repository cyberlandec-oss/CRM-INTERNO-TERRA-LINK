/** Oficina principal de AG TECH EC (dato aportado por la empresa, 2026-10-04). */
export const OFFICE = {
  street: "Av. de los Shyris N35-174 y Suecia",
  city: "Quito",
  region: "Pichincha",
  country: "Ecuador",
  countryCode: "EC",
  phoneDisplay: "+593 2 515 5524",
  phoneHref: "tel:+59325155524",
  phoneE164: "+593-2-515-5524",
} as const;

export const OFFICE_ADDRESS_LINE = `${OFFICE.street}, ${OFFICE.city}, ${OFFICE.country}`;
