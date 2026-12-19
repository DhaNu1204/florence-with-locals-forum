import type { Locale } from "../config";
import { en, type Messages } from "./en";
import { es } from "./es";
import { it } from "./it";

const dictionaries: Record<Locale, Messages> = { en, es, it };

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale] ?? en;
}

export type { Messages };
