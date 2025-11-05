import { useEthereum } from '@/hooks/useEthereum';
import { useBalances } from '@/hooks/useBalances';
import { useOraclePrice } from '@/hooks/useOraclePrice';
import { usePledges } from '@/hooks/usePledges';
import { BalanceCard } from '@/components/BalanceCard';
import { PriceCard } from '@/components/PriceCard';
import { PledgesTable } from '@/components/PledgesTable';

const Index = () => {
  const { provider, account, isCorrectNetwork } = useEthereum();
  const { data: balances, isLoading: balancesLoading } = useBalances(provider, account);
  const { data: priceRaw, isLoading: priceLoading } = useOraclePrice(provider);
  const { data: pledges, isLoading: pledgesLoading } = usePledges(provider, account);

  if (!account) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-8 text-center">
            <div className="card border-0 shadow-sm p-5">
              <i className="bi bi-wallet2 display-1 text-muted mb-4"></i>
              <h2 className="mb-3">Bem-vindo ao Pledge Platform</h2>
              <p className="text-muted mb-4">
                Conecte sua carteira Metamask para começar a gerenciar seus pledges.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isCorrectNetwork) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">
          <h4 className="alert-heading">
            <i className="bi bi-exclamation-triangle me-2"></i>
            Rede Incorreta
          </h4>
          <p className="mb-0">
            Por favor, conecte-se à rede Arbitrum Sepolia para usar o aplicativo.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h1 className="display-5 fw-bold mb-2">
          <i className="bi bi-speedometer2 me-2"></i>
          Dashboard
        </h1>
        <p className="text-muted">Gerencie seus pledges e acompanhe seu portfólio</p>
      </div>

      <div className="mb-4">
        <BalanceCard
          usdcBalance={balances?.usdc || 0n}
          silverBalance={balances?.silver || 0n}
          usdcDecimals={balances?.usdcDecimals || 6}
          isLoading={balancesLoading}
        />
      </div>

      <div className="mb-4">
        <PriceCard
          priceRaw={priceRaw || 0n}
          isLoading={priceLoading}
        />
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <h5 className="card-title mb-4">
            <i className="bi bi-list-check me-2"></i>
            Meus Pledges
          </h5>
          <PledgesTable
            pledges={pledges || []}
            isLoading={pledgesLoading}
            priceRaw={priceRaw || 0n}
          />
        </div>
      </div>
    </div>
  );
};

export default Index;
