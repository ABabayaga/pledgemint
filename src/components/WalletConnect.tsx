import { useEthereum } from '@/hooks/useEthereum';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Wallet, Shield, ArrowRight } from 'lucide-react';

export function WalletConnect() {
  const { connectWallet, isConnecting } = useEthereum();

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <Card className="max-w-2xl w-full p-8 md:p-12">
        <div className="text-center space-y-6">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full" />
              <div className="relative bg-primary/10 p-6 rounded-2xl">
                <Wallet className="w-16 h-16 text-primary" />
              </div>
            </div>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">
              Bem-vindo ao Pledge Platform
            </h1>
            <p className="text-muted-foreground text-lg">
              Conecte sua carteira para começar a gerenciar seus pledges
            </p>
          </div>

          {/* Connect Button */}
          <div className="pt-4">
            <Button
              size="lg"
              onClick={connectWallet}
              disabled={isConnecting}
              className="w-full sm:w-auto px-8 text-base"
            >
              <Wallet className="mr-2 h-5 w-5" />
              {isConnecting ? 'Conectando...' : 'Conectar Carteira'}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 pt-8 text-left">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Shield className="h-5 w-5" />
                <h3 className="font-semibold">Seguro</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Seus ativos são protegidos por contratos inteligentes auditados
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Wallet className="h-5 w-5" />
                <h3 className="font-semibold">Simples</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Interface intuitiva para gerenciar seus pledges facilmente
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <ArrowRight className="h-5 w-5" />
                <h3 className="font-segmibold">Rápido</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Transações rápidas na rede Arbitrum Sepolia
              </p>
            </div>
          </div>

          {/* Info */}
          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              Você precisa ter o{' '}
              <a
                href="https://metamask.io"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium"
              >
                MetaMask
              </a>{' '}
              instalado para continuar
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
