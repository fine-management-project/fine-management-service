import { Currency as CurrencyGenerated } from 'src/integrations/generated/prisma/enums';
import { Currency } from '../../domain/enums/currency.enum';

export const generatedCurrencyToCurrencyMap: Record<
  CurrencyGenerated,
  Currency
> = {
  [CurrencyGenerated.USD]: Currency.USD,
  [CurrencyGenerated.UAH]: Currency.UAH,
  [CurrencyGenerated.EUR]: Currency.EUR,
} as const;
