// Formatação de valores

export function formatUSDC(value: bigint, decimals: number = 6): string {
  const num = Number(value) / Math.pow(10, decimals);
  return num.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatOunces(ounces: bigint): string {
  const num = Number(ounces);
  return num.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

export function formatPrice(priceRaw: bigint): string {
  const price = Number(priceRaw) / 1e8; // Oracle retorna com 8 decimais
  return price.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function toBaseUnits(amount: string, decimals: number = 6): bigint {
  try {
    const [integer, decimal = ''] = amount.replace(',', '.').split('.');
    const paddedDecimal = decimal.padEnd(decimals, '0').slice(0, decimals);
    const combined = integer + paddedDecimal;
    return BigInt(combined);
  } catch {
    return 0n;
  }
}

export function fromBaseUnits(value: bigint, decimals: number = 6): string {
  const str = value.toString().padStart(decimals + 1, '0');
  const integerPart = str.slice(0, -decimals) || '0';
  const decimalPart = str.slice(-decimals);
  return `${integerPart}.${decimalPart}`;
}

export function calculateUsdcFromOunces(ounces: bigint, priceRaw: bigint): bigint {
  // USDC = (ounces * priceRaw) / 1e14
  return (ounces * priceRaw) / BigInt(1e14);
}

export function truncateAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function getExplorerUrl(hash: string, type: 'tx' | 'address' = 'tx'): string {
  const base = 'https://sepolia.arbiscan.io';
  return type === 'tx' ? `${base}/tx/${hash}` : `${base}/address/${hash}`;
}
