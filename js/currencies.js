// Supported currencies: code -> [name, ISO country code for the flag]
const CURRENCIES = {
  USD: ["US Dollar", "us"], EUR: ["Euro", "eu"], GBP: ["British Pound", "gb"],
  JPY: ["Japanese Yen", "jp"], CHF: ["Swiss Franc", "ch"], CAD: ["Canadian Dollar", "ca"],
  AUD: ["Australian Dollar", "au"], NZD: ["New Zealand Dollar", "nz"], SGD: ["Singapore Dollar", "sg"],
  HKD: ["Hong Kong Dollar", "hk"], CNY: ["Chinese Yuan", "cn"], INR: ["Indian Rupee", "in"],
  KRW: ["South Korean Won", "kr"], THB: ["Thai Baht", "th"], MYR: ["Malaysian Ringgit", "my"],
  IDR: ["Indonesian Rupiah", "id"], PHP: ["Philippine Peso", "ph"], VND: ["Vietnamese Dong", "vn"],
  TRY: ["Turkish Lira", "tr"], RUB: ["Russian Ruble", "ru"], KZT: ["Kazakhstani Tenge", "kz"],
  KGS: ["Kyrgyzstani Som", "kg"], UZS: ["Uzbekistani Som", "uz"], UAH: ["Ukrainian Hryvnia", "ua"],
  PLN: ["Polish Zloty", "pl"], CZK: ["Czech Koruna", "cz"], SEK: ["Swedish Krona", "se"],
  NOK: ["Norwegian Krone", "no"], DKK: ["Danish Krone", "dk"], AED: ["UAE Dirham", "ae"],
  SAR: ["Saudi Riyal", "sa"], ILS: ["Israeli Shekel", "il"], EGP: ["Egyptian Pound", "eg"],
  ZAR: ["South African Rand", "za"], BRL: ["Brazilian Real", "br"], MXN: ["Mexican Peso", "mx"],
  ARS: ["Argentine Peso", "ar"],
};
const flagUrl = (code) => `https://flagcdn.com/w80/${(CURRENCIES[code] || ["", "un"])[1]}.png`;
