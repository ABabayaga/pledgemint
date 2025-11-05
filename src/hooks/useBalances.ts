import { useQuery } from '@tanstack/react-query';
import { getUsdcContract, getSilverContract } from '@/lib/eth/contracts';
import { BrowserProvider } from 'ethers';

export function useBalances(provider: BrowserProvider | null, account: string) {
  return useQuery({
    queryKey: ['balances', account],
    queryFn: async () => {
      if (!provider || !account) throw new Error('Provider ou account não disponível');

      const usdcContract = getUsdcContract(provider);
      const silverContract = getSilverContract(provider);

      const [usdcBalance, silverBalance, usdcDecimals] = await Promise.all([
        usdcContract.balanceOf(account),
        silverContract.balanceOf(account),
        usdcContract.decimals(),
      ]);

      return {
        usdc: usdcBalance as bigint,
        silver: silverBalance as bigint,
        usdcDecimals: Number(usdcDecimals),
      };
    },
    enabled: !!provider && !!account,
    refetchInterval: 10000,
  });
}
