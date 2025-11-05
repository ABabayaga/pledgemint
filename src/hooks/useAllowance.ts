import { useQuery } from '@tanstack/react-query';
import { getUsdcContract, CONTRACTS } from '@/lib/eth/contracts';
import { BrowserProvider } from 'ethers';

export function useAllowance(provider: BrowserProvider | null, account: string) {
  return useQuery({
    queryKey: ['allowance', account],
    queryFn: async () => {
      if (!provider || !account) throw new Error('Provider ou account não disponível');

      const usdcContract = getUsdcContract(provider);
      const allowance = await usdcContract.allowance(account, CONTRACTS.PLATFORM);

      return allowance as bigint;
    },
    enabled: !!provider && !!account,
  });
}
