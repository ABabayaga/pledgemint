import { useState } from 'react';
import { Pledge } from '@/hooks/usePledges';
import { formatOunces, formatPrice, formatUSDC, calculateUsdcFromOunces, getExplorerUrl } from '@/lib/format';
import { PayModal } from './PayModal';

interface PledgesTableProps {
  pledges: Pledge[];
  isLoading: boolean;
  priceRaw: bigint;
}

export function PledgesTable({ pledges, isLoading, priceRaw }: PledgesTableProps) {
  const [selectedPledge, setSelectedPledge] = useState<Pledge | null>(null);
  const [showPayModal, setShowPayModal] = useState(false);

  const handlePay = (pledge: Pledge) => {
    setSelectedPledge(pledge);
    setShowPayModal(true);
  };

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando pledges...</span>
        </div>
      </div>
    );
  }

  if (pledges.length === 0) {
    return (
      <div className="alert alert-info">
        <i className="bi bi-info-circle me-2"></i>
        Você ainda não possui pledges registrados.
      </div>
    );
  }

  return (
    <>
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Onças (oz)</th>
              <th>Preço XAG</th>
              <th>Dívida USDC</th>
              <th>Agreement ID</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {pledges.map((pledge) => {
              const usdcTotal = calculateUsdcFromOunces(pledge.quantityInOunces, priceRaw);
              
              return (
                <tr key={pledge.id}>
                  <td>
                    <span className="badge bg-secondary">#{pledge.id}</span>
                  </td>
                  <td>{formatOunces(pledge.quantityInOunces)}</td>
                  <td>${formatPrice(pledge.ouncePrice)}</td>
                  <td>
                    <strong className="text-primary">${formatUSDC(usdcTotal, 6)}</strong>
                  </td>
                  <td>
                    <code className="small">{pledge.agreementId.toString()}</code>
                  </td>
                  <td>
                    {pledge.redemptionApproved ? (
                      <span className="badge bg-success">
                        <i className="bi bi-check-circle me-1"></i>
                        Apto a resgate
                      </span>
                    ) : (
                      <span className="badge bg-warning text-dark">
                        <i className="bi bi-clock me-1"></i>
                        Em aberto
                      </span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => handlePay(pledge)}
                      disabled={pledge.redemptionApproved}
                    >
                      <i className="bi bi-cash-coin me-1"></i>
                      Pagar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selectedPledge && (
        <PayModal
          show={showPayModal}
          onClose={() => {
            setShowPayModal(false);
            setSelectedPledge(null);
          }}
          pledge={selectedPledge}
          priceRaw={priceRaw}
        />
      )}
    </>
  );
}
