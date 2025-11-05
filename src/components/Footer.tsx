export function Footer() {
  return (
    <footer className="bg-dark text-light py-4 mt-auto">
      <div className="container">
        <div className="row">
          <div className="col-md-6">
            <h5 className="mb-3">
              <i className="bi bi-shield-check me-2"></i>
              Pledge Platform
            </h5>
            <p className="text-muted small">
              Sistema descentralizado para gestão de pledges em Arbitrum Sepolia.
            </p>
          </div>
          <div className="col-md-6 text-md-end">
            <p className="mb-2">
              <a href="https://sepolia.arbiscan.io/" target="_blank" rel="noopener noreferrer" className="text-light text-decoration-none">
                <i className="bi bi-box-arrow-up-right me-1"></i>
                Arbitrum Sepolia Explorer
              </a>
            </p>
            <p className="text-muted small mb-0">
              © 2025 Pledge Platform. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
