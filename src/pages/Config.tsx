import { toast } from 'react-toastify';
import { CONTRACTS } from '@/lib/eth/contracts';
import { getExplorerUrl } from '@/lib/format';
import { useEthereum } from '@/hooks/useEthereum';

const Config = () => {
  const { chainId, switchNetwork } = useEthereum();

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copiado!`);
  };

  const contracts = [
    { label: 'Pledge Platform', address: CONTRACTS.PLATFORM, icon: 'shield-check' },
    { label: 'USDC', address: CONTRACTS.USDC, icon: 'cash-coin' },
    { label: 'Silver (cAg)', address: CONTRACTS.SILVER, icon: 'gem' },
    { label: 'XAG Oracle', address: CONTRACTS.XAG_ORACLE, icon: 'graph-up' },
    { label: 'Lending Pool', address: CONTRACTS.LENDING_POOL, icon: 'bank' },
  ];

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h1 className="display-5 fw-bold mb-2">
          <i className="bi bi-info-circle me-2"></i>
          Configuração
        </h1>
        <p className="text-muted">Endereços dos contratos e informações da rede</p>
      </div>

      <div className="row">
        <div className="col-lg-8">
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h5 className="card-title mb-4">
                <i className="bi bi-file-earmark-code me-2"></i>
                Endereços dos Contratos
              </h5>

              <div className="list-group list-group-flush">
                {contracts.map((contract) => (
                  <div key={contract.address} className="list-group-item px-0">
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="flex-grow-1">
                        <h6 className="mb-1">
                          <i className={`bi bi-${contract.icon} me-2 text-primary`}></i>
                          {contract.label}
                        </h6>
                        <code className="small text-muted">{contract.address}</code>
                      </div>
                      <div className="btn-group">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => copyToClipboard(contract.address, contract.label)}
                          title="Copiar endereço"
                        >
                          <i className="bi bi-clipboard"></i>
                        </button>
                        <a
                          href={getExplorerUrl(contract.address, 'address')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-primary"
                          title="Ver no explorador"
                        >
                          <i className="bi bi-box-arrow-up-right"></i>
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-4">
                <i className="bi bi-hdd-network me-2"></i>
                Informações da Rede
              </h5>

              <div className="mb-3">
                <label className="form-label small text-muted">Rede Conectada</label>
                <div className="p-3 bg-light rounded">
                  {chainId === '0x66eee' ? (
                    <div className="d-flex align-items-center">
                      <span className="badge bg-success me-2">
                        <i className="bi bi-check-circle"></i>
                      </span>
                      <strong>Arbitrum Sepolia</strong>
                    </div>
                  ) : (
                    <div>
                      <div className="d-flex align-items-center mb-2">
                        <span className="badge bg-warning text-dark me-2">
                          <i className="bi bi-exclamation-triangle"></i>
                        </span>
                        <strong>Rede Incorreta</strong>
                      </div>
                      <button
                        className="btn btn-primary btn-sm w-100"
                        onClick={switchNetwork}
                      >
                        <i className="bi bi-arrow-repeat me-2"></i>
                        Trocar para Arbitrum Sepolia
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small text-muted">Chain ID</label>
                <div className="p-3 bg-light rounded">
                  <code>{chainId || 'Não conectado'}</code>
                  <small className="d-block text-muted mt-1">
                    (Arbitrum Sepolia: 0x66eee)
                  </small>
                </div>
              </div>

              <div className="alert alert-info mb-0">
                <small>
                  <i className="bi bi-info-circle me-2"></i>
                  Use o Arbitrum Sepolia Testnet para interagir com os contratos.
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Config;
