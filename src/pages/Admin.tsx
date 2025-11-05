import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useEthereum } from '@/hooks/useEthereum';
import { useOraclePrice } from '@/hooks/useOraclePrice';
import { usePledges } from '@/hooks/usePledges';
import { getPlatformContract } from '@/lib/eth/contracts';
import { CreatePledgeForm } from '@/components/Admin/CreatePledgeForm';
import { PledgesTable } from '@/components/PledgesTable';

const Admin = () => {
  const navigate = useNavigate();
  const { provider, account, isCorrectNetwork } = useEthereum();
  const { data: priceRaw, isLoading: priceLoading } = useOraclePrice(provider);
  
  const [isPledgee, setIsPledgee] = useState<boolean | null>(null);
  const [searchAddress, setSearchAddress] = useState('');
  const [viewingAddress, setViewingAddress] = useState('');

  const { data: pledges, isLoading: pledgesLoading } = usePledges(provider, viewingAddress);

  // Verificar se o usuário é o pledgee
  useEffect(() => {
    const checkPledgee = async () => {
      if (!provider || !account) return;

      try {
        const platformContract = getPlatformContract(provider);
        const pledgeeAddress = await platformContract.pledgee();
        
        const isPledgeeUser = pledgeeAddress.toLowerCase() === account.toLowerCase();
        setIsPledgee(isPledgeeUser);

        if (!isPledgeeUser) {
          toast.error('Acesso negado. Apenas o pledgee pode acessar esta página.');
          navigate('/');
        }
      } catch (error) {
        console.error('Erro ao verificar pledgee:', error);
        toast.error('Erro ao verificar permissões.');
      }
    };

    checkPledgee();
  }, [provider, account, navigate]);

  const handleSearch = () => {
    if (!searchAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      toast.warning('Endereço inválido.');
      return;
    }
    setViewingAddress(searchAddress);
  };

  if (!account || !isCorrectNetwork) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">
          <h4 className="alert-heading">
            <i className="bi bi-exclamation-triangle me-2"></i>
            Acesso Restrito
          </h4>
          <p className="mb-0">
            Conecte-se à rede Arbitrum Sepolia para acessar o painel administrativo.
          </p>
        </div>
      </div>
    );
  }

  if (isPledgee === null) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Verificando permissões...</span>
        </div>
      </div>
    );
  }

  if (isPledgee === false) {
    return null;
  }

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h1 className="display-5 fw-bold mb-2">
          <i className="bi bi-gear me-2"></i>
          Painel Administrativo
        </h1>
        <p className="text-muted">Criar e gerenciar pledges</p>
      </div>

      <div className="row">
        <div className="col-lg-5 mb-4">
          <CreatePledgeForm priceRaw={priceRaw || 0n} />
        </div>

        <div className="col-lg-7">
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h5 className="card-title mb-3">
                <i className="bi bi-search me-2"></i>
                Buscar Pledges por Endereço
              </h5>
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="0x..."
                  value={searchAddress}
                  onChange={(e) => setSearchAddress(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button className="btn btn-primary" onClick={handleSearch}>
                  <i className="bi bi-search me-2"></i>
                  Buscar
                </button>
              </div>
            </div>
          </div>

          {viewingAddress && (
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title mb-3">
                  Pledges de <code className="small">{viewingAddress}</code>
                </h5>
                <PledgesTable
                  pledges={pledges || []}
                  isLoading={pledgesLoading}
                  priceRaw={priceRaw || 0n}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;
