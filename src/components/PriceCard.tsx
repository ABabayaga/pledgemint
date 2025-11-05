import { useState } from 'react';
import { formatPrice, calculateUsdcFromOunces, formatUSDC } from '@/lib/format';

interface PriceCardProps {
  priceRaw: bigint;
  isLoading: boolean;
}

export function PriceCard({ priceRaw, isLoading }: PriceCardProps) {
  const [ounces, setOunces] = useState('');

  const estimatedUsdc = ounces && !isNaN(parseFloat(ounces))
    ? calculateUsdcFromOunces(BigInt(Math.floor(parseFloat(ounces) * 100)), priceRaw)
    : 0n;

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body">
        <h5 className="card-title mb-4">
          <i className="bi bi-graph-up-arrow me-2 text-success"></i>
          Preço XAG Atual
        </h5>

        <div className="row align-items-center">
          <div className="col-md-6">
            <div className="text-center p-3 bg-light rounded">
              {isLoading ? (
                <div className="spinner-border text-success" role="status">
                  <span className="visually-hidden">Carregando...</span>
                </div>
              ) : (
                <>
                  <div className="text-muted small mb-1">Preço por onça troy</div>
                  <h2 className="mb-0 text-success">${formatPrice(priceRaw)}</h2>
                </>
              )}
            </div>
          </div>

          <div className="col-md-6">
            <label className="form-label small text-muted">Simulador de Conversão</label>
            <div className="input-group mb-3">
              <input
                type="number"
                className="form-control"
                placeholder="Onças"
                value={ounces}
                onChange={(e) => setOunces(e.target.value)}
                step="0.01"
                min="0"
              />
              <span className="input-group-text">oz</span>
            </div>
            
            {ounces && (
              <div className="alert alert-info mb-0 py-2">
                <small>
                  <i className="bi bi-arrow-right me-2"></i>
                  Estimado: <strong>${formatUSDC(estimatedUsdc, 6)}</strong> USDC
                </small>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
