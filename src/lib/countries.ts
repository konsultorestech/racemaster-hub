// Catalogo de paises soportados en RaceMaster Hub.
// Ordenado por relevancia para el MVP: Venezuela primero, luego LATAM
// hispanohablante, despues Brasil/USA/Espana y resto.

export const COUNTRIES = [
  { code: "VE", name: "Venezuela", flag: "🇻🇪" },
  { code: "CO", name: "Colombia", flag: "🇨🇴" },
  { code: "PA", name: "Panamá", flag: "🇵🇦" },
  { code: "MX", name: "México", flag: "🇲🇽" },
  { code: "AR", name: "Argentina", flag: "🇦🇷" },
  { code: "CL", name: "Chile", flag: "🇨🇱" },
  { code: "PE", name: "Perú", flag: "🇵🇪" },
  { code: "EC", name: "Ecuador", flag: "🇪🇨" },
  { code: "BO", name: "Bolivia", flag: "🇧🇴" },
  { code: "UY", name: "Uruguay", flag: "🇺🇾" },
  { code: "PY", name: "Paraguay", flag: "🇵🇾" },
  { code: "CR", name: "Costa Rica", flag: "🇨🇷" },
  { code: "DO", name: "República Dominicana", flag: "🇩🇴" },
  { code: "GT", name: "Guatemala", flag: "🇬🇹" },
  { code: "HN", name: "Honduras", flag: "🇭🇳" },
  { code: "NI", name: "Nicaragua", flag: "🇳🇮" },
  { code: "SV", name: "El Salvador", flag: "🇸🇻" },
  { code: "CU", name: "Cuba", flag: "🇨🇺" },
  { code: "PR", name: "Puerto Rico", flag: "🇵🇷" },
  { code: "BR", name: "Brasil", flag: "🇧🇷" },
  { code: "ES", name: "España", flag: "🇪🇸" },
  { code: "US", name: "Estados Unidos", flag: "🇺🇸" },
] as const;

export type CountryCode = (typeof COUNTRIES)[number]["code"];

export function getCountry(code: string) {
  return COUNTRIES.find((c) => c.code === code.toUpperCase());
}

export const LANGUAGES = [
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "pt", name: "Português", flag: "🇧🇷" },
] as const;
