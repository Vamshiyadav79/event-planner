import React, { createContext, useContext, useState, useCallback } from 'react';
import { useAuth, api } from '../App';
import toast from 'react-hot-toast';

const CurrencyContext = createContext(null);

const CURRENCIES = [
  { code: 'USD', symbol: '$', locale: 'en-US', label: 'US Dollar' },
  { code: 'EUR', symbol: '\u20AC', locale: 'de-DE', label: 'Euro' },
  { code: 'GBP', symbol: '\u00A3', locale: 'en-GB', label: 'British Pound' },
  { code: 'INR', symbol: '\u20B9', locale: 'en-IN', label: 'Indian Rupee' },
  { code: 'CAD', symbol: 'CA$', locale: 'en-CA', label: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', locale: 'en-AU', label: 'Australian Dollar' },
  { code: 'AED', symbol: 'AED', locale: 'ar-AE', label: 'UAE Dirham' },
];

export function CurrencyProvider({ children }) {
  const { user, setUser } = useAuth();
  const [currency, setCurrencyState] = useState(user?.currency || 'USD');

  const setCurrency = useCallback(async (code) => {
    setCurrencyState(code);
    try {
      const updated = await api.patch('/api/auth/settings', { currency: code });
      setUser(updated);
      toast.success(`Currency set to ${code}`);
    } catch (err) {
      toast.error('Failed to save currency');
    }
  }, [setUser]);

  const fmt = useCallback((amount, overrideCurrency) => {
    const c = overrideCurrency || currency;
    const info = CURRENCIES.find(x => x.code === c) || CURRENCIES[0];
    try {
      return new Intl.NumberFormat(info.locale, {
        style: 'currency', currency: c,
        minimumFractionDigits: 0, maximumFractionDigits: 0,
      }).format(amount || 0);
    } catch {
      return `${info.symbol}${(amount || 0).toLocaleString()}`;
    }
  }, [currency]);

  const fmtFull = useCallback((amount, overrideCurrency) => {
    const c = overrideCurrency || currency;
    const info = CURRENCIES.find(x => x.code === c) || CURRENCIES[0];
    try {
      return new Intl.NumberFormat(info.locale, {
        style: 'currency', currency: c,
        minimumFractionDigits: 2, maximumFractionDigits: 2,
      }).format(amount || 0);
    } catch {
      return `${info.symbol}${(amount || 0).toLocaleString()}`;
    }
  }, [currency]);

  const getSymbol = useCallback((overrideCurrency) => {
    const c = overrideCurrency || currency;
    const info = CURRENCIES.find(x => x.code === c) || CURRENCIES[0];
    return info.symbol;
  }, [currency]);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, fmt, fmtFull, getSymbol, CURRENCIES }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => useContext(CurrencyContext);
export { CURRENCIES };
