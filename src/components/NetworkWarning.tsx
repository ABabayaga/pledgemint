import { useEthereum } from '@/hooks/useEthereum';

export function NetworkWarning() {
  const { account, isCorrectNetwork, switchNetwork } = useEthereum();

  if (!account) {
    return (
      <div className="alert alert-warning mb-0" role="alert">
        <div className="container d-flex align-items-center justify-content-between">
          <div>
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            <strong>Carteira não conectada.</strong> Conecte sua carteira para usar o aplicativo.
          </div>
        </div>
      </div>
    );
  }

  if (!isCorrectNetwork) {
    return (
      <div className="alert alert-danger mb-0" role="alert">
        <div className="container d-flex align-items-center justify-content-between">
          <div>
            <i className="bi bi-exclamation-octagon-fill me-2"></i>
            <strong>Rede incorreta.</strong> Você precisa estar conectado à Arbitrum Sepolia.
          </div>
          <button className="btn btn-light btn-sm" onClick={switchNetwork}>
            <i className="bi bi-arrow-repeat me-1"></i>
            Trocar para Arbitrum Sepolia
          </button>
        </div>
      </div>
    );
  }

  return null;
}
