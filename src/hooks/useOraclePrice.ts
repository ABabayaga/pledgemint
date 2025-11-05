import { useQuery } from '@tanstack/react-query';
import { getOracleContract } from '@/lib/eth/contracts';
import { BrowserProvider } from 'ethers';

export function useOraclePrice(provider: BrowserProvider | null) {
  return useQuery({
    queryKey: ['oraclePrice'],
    queryFn: async () => {
      if (!provider) throw new Error('Provider não disponível');

      const oracleContract = getOracleContract(provider);
      const priceRaw = await oracleContract.getXAGPriceUpdated();

      return priceRaw as bigint;
    },
    enabled: !!provider,
    refetchInterval: 30000, // Atualiza a cada 30s
  });
}
