import { useQuery } from '@tanstack/react-query';
import { getPlatformContract } from '@/lib/eth/contracts';
import { BrowserProvider } from 'ethers';

export interface Pledge {
  id: number;
  pledgor: string;
  quantityInOunces: bigint;
  ouncePrice: bigint;
  agreementId: bigint;
  createdAt: bigint;
  redemptionApproved: boolean;
}

export function usePledges(provider: BrowserProvider | null, account: string) {
  return useQuery({
    queryKey: ['pledges', account],
    queryFn: async () => {
      if (!provider || !account) throw new Error('Provider ou account não disponível');

      const platformContract = getPlatformContract(provider);
      const pledgeIds = await platformContract.getPledgorById(account);

      const pledges: Pledge[] = [];
      for (const id of pledgeIds) {
        const pledge = await platformContract.getPledgeById(id);
        pledges.push({
          id: Number(pledge.id),
          pledgor: pledge.pledgor,
          quantityInOunces: pledge.quantityInOunces,
          ouncePrice: pledge.ouncePrice,
          agreementId: pledge.agreementId,
          createdAt: pledge.createdAt,
          redemptionApproved: pledge.redemptionApproved,
        });
      }

      return pledges;
    },
    enabled: !!provider && !!account,
    refetchInterval: 10000,
  });
}

export function usePledge(provider: BrowserProvider | null, pledgeId: number | null) {
  return useQuery({
    queryKey: ['pledge', pledgeId],
    queryFn: async () => {
      if (!provider || pledgeId === null) throw new Error('Provider ou pledgeId não disponível');

      const platformContract = getPlatformContract(provider);
      const pledge = await platformContract.getPledgeById(pledgeId);

      return {
        id: Number(pledge.id),
        pledgor: pledge.pledgor,
        quantityInOunces: pledge.quantityInOunces,
        ouncePrice: pledge.ouncePrice,
        agreementId: pledge.agreementId,
        createdAt: pledge.createdAt,
        redemptionApproved: pledge.redemptionApproved,
      } as Pledge;
    },
    enabled: !!provider && pledgeId !== null,
  });
}
