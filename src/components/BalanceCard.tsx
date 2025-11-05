import { formatUSDC, formatOunces } from '@/lib/format';

interface BalanceCardProps {
  usdcBalance: bigint;
  silverBalance: bigint;
  usdcDecimals: number;
  isLoading: boolean;
}

export function BalanceCard({ usdcBalance, silverBalance, usdcDecimals, isLoading }: BalanceCardProps) {
  return (
    <div className="row g-3">
      <div className="col-md-6">
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <div className="d-flex align-items-center mb-2">
              <div className="bg-primary bg-opacity-10 rounded-circle p-3 me-3">
                <i className="bi bi-cash-coin text-primary fs-4"></i>
              </div>
              <div>
                <h6 className="text-muted mb-0 small">Saldo USDC</h6>
                {isLoading ? (
                  <div className="spinner-border spinner-border-sm text-primary" role="status">
                    <span className="visually-hidden">Carregando...</span>
                  </div>
                ) : (
                  <h3 className="mb-0">${formatUSDC(usdcBalance, usdcDecimals)}</h3>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-md-6">
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <div className="d-flex align-items-center mb-2">
              <div className="bg-secondary bg-opacity-10 rounded-circle p-3 me-3">
                <i className="bi bi-gem text-secondary fs-4"></i>
              </div>
              <div>
                <h6 className="text-muted mb-0 small">Saldo Silver (cAg)</h6>
                {isLoading ? (
                  <div className="spinner-border spinner-border-sm text-secondary" role="status">
                    <span className="visually-hidden">Carregando...</span>
                  </div>
                ) : (
                  <h3 className="mb-0">{formatOunces(silverBalance)} oz</h3>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
