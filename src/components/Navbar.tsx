import { Link } from 'react-router-dom';
import { truncateAddress } from '@/lib/format';
import { useEthereum } from '@/hooks/useEthereum';

export function Navbar() {
  const { account, isConnecting, isCorrectNetwork, connectWallet, switchNetwork } = useEthereum();

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="bi bi-shield-check me-2"></i>
          Pledge Platform
        </Link>
        
        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                <i className="bi bi-house-door me-1"></i>
                Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/admin">
                <i className="bi bi-gear me-1"></i>
                Admin
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/config">
                <i className="bi bi-info-circle me-1"></i>
                Config
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/approve">
                <i className="bi bi-check-circle me-1"></i>
                Approve USDC
              </Link>
            </li>
            
            <li className="nav-item ms-3">
              {!account ? (
                <button 
                  className="btn btn-light btn-sm" 
                  onClick={connectWallet}
                  disabled={isConnecting}
                >
                  <i className="bi bi-wallet2 me-2"></i>
                  {isConnecting ? 'Conectando...' : 'Conectar Carteira'}
                </button>
              ) : (
                <div className="d-flex align-items-center gap-2">
                  {!isCorrectNetwork && (
                    <button 
                      className="btn btn-warning btn-sm" 
                      onClick={switchNetwork}
                    >
                      <i className="bi bi-arrow-repeat me-1"></i>
                      Trocar Rede
                    </button>
                  )}
                  <span className="badge bg-light text-dark">
                    <i className="bi bi-person-circle me-1"></i>
                    {truncateAddress(account)}
                  </span>
                </div>
              )}
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
