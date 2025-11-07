import { useState, useEffect } from 'react';
import { useEthereum } from '@/hooks/useEthereum';
import { useBalances } from '@/hooks/useBalances';
import { useAllowance } from '@/hooks/useAllowance';
import { getUsdcContract, CONTRACTS } from '@/lib/eth/contracts';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Wallet, RefreshCcw, Copy, AlertCircle, CheckCircle2, Loader2, ExternalLink } from 'lucide-react';
import { formatUSDC, fromBaseUnits, toBaseUnits, truncateAddress } from '@/lib/format';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const Index = () => {
  const { provider, signer, account, isCorrectNetwork, connectWallet, switchNetwork, isConnecting } = useEthereum();
  const { data: balances, refetch: refetchBalances } = useBalances(provider, account);
  const { data: allowance, refetch: refetchAllowance } = useAllowance(provider, account);

  const [symbol, setSymbol] = useState<string>('USDC');
  const [decimals, setDecimals] = useState<number>(6);
  const [inputValue, setInputValue] = useState<string>('');
  const [isApproving, setIsApproving] = useState(false);
  const [txHash, setTxHash] = useState<string>('');
  const [txStatus, setTxStatus] = useState<'idle' | 'signing' | 'pending' | 'confirmed'>('idle');
  const [showRevokeDialog, setShowRevokeDialog] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);

  useEffect(() => {
    if (provider && account && isCorrectNetwork) {
      loadTokenInfo();
    }
  }, [provider, account, isCorrectNetwork]);

  const loadTokenInfo = async () => {
    try {
      const usdcContract = getUsdcContract(provider!);
      const [sym, dec] = await Promise.all([
        usdcContract.symbol(),
        usdcContract.decimals(),
      ]);
      setSymbol(sym);
      setDecimals(Number(dec));
    } catch (error) {
      console.error('Erro ao carregar informações do token:', error);
    }
  };

  const handleRefresh = () => {
    refetchBalances();
    refetchAllowance();
    toast({
      title: "Atualizado",
      description: "Saldo e allowance atualizados com sucesso.",
    });
  };

  const handleMaxClick = () => {
    if (balances?.usdc) {
      const maxValue = fromBaseUnits(balances.usdc, decimals);
      setInputValue(maxValue);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado!",
      description: `${label} copiado para a área de transferência.`,
    });
  };

  const validateInput = (value: string): { valid: boolean; error?: string } => {
    if (!value || value === '') {
      return { valid: false, error: 'Insira um valor' };
    }

    const num = parseFloat(value);
    if (isNaN(num) || num < 0) {
      return { valid: false, error: 'Insira um número válido positivo' };
    }

    const parts = value.split('.');
    if (parts.length > 1 && parts[1].length > decimals) {
      return { valid: false, error: `Máximo de ${decimals} casas decimais` };
    }

    return { valid: true };
  };

  const handleApprove = async () => {
    if (!signer || !account) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Conecte sua carteira primeiro.",
      });
      return;
    }

    const validation = validateInput(inputValue);
    if (!validation.valid) {
      toast({
        variant: "destructive",
        title: "Valor inválido",
        description: validation.error,
      });
      return;
    }

    try {
      setIsApproving(true);
      setTxStatus('signing');
      setTxHash('');

      const amount = toBaseUnits(inputValue, decimals);
      const usdcContract = getUsdcContract(signer);

      const tx = await usdcContract.approve(CONTRACTS.PLATFORM, amount);
      
      setTxHash(tx.hash);
      setTxStatus('pending');

      toast({
        title: "Transação enviada",
        description: "Aguardando confirmação na blockchain...",
      });

      await tx.wait();

      setTxStatus('confirmed');
      toast({
        title: "ATC Concluída!",
        description: `Allowance de ${inputValue} ${symbol} aprovado com sucesso.`,
      });

      // Atualizar allowance
      setTimeout(() => {
        refetchAllowance();
        setInputValue('');
        setTxHash('');
        setTxStatus('idle');
      }, 2000);

    } catch (error: any) {
      console.error('Erro ao aprovar:', error);
      
      let errorMessage = 'Erro desconhecido ao aprovar.';
      
      if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
        errorMessage = 'Transação negada pelo usuário.';
      } else if (error.message?.includes('insufficient funds')) {
        errorMessage = 'Saldo insuficiente para pagar as taxas de gás.';
      }

      toast({
        variant: "destructive",
        title: "Erro na aprovação",
        description: errorMessage,
      });

      setTxStatus('idle');
      setTxHash('');
    } finally {
      setIsApproving(false);
    }
  };

  const handleRevoke = async () => {
    if (!signer || !account) return;

    try {
      setIsRevoking(true);
      const usdcContract = getUsdcContract(signer);
      
      const tx = await usdcContract.approve(CONTRACTS.PLATFORM, 0n);
      
      toast({
        title: "Revogando allowance",
        description: "Aguardando confirmação...",
      });

      await tx.wait();

      toast({
        title: "Allowance revogado",
        description: "Allowance zerado com sucesso.",
      });

      refetchAllowance();
      setShowRevokeDialog(false);
    } catch (error: any) {
      console.error('Erro ao revogar:', error);
      
      let errorMessage = 'Erro ao revogar allowance.';
      if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
        errorMessage = 'Transação negada pelo usuário.';
      }

      toast({
        variant: "destructive",
        title: "Erro",
        description: errorMessage,
      });
    } finally {
      setIsRevoking(false);
    }
  };

  const getExplorerUrl = (hash: string) => {
    return `https://sepolia.arbiscan.io/tx/${hash}`;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">ATC USDC (Approve)</h1>
          <p className="text-muted-foreground">
            Autorize o PledgePlatform a movimentar seus USDC
          </p>
        </div>

        {/* Card: Conectar Carteira */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Conectar Carteira
          </h2>

          {!account ? (
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Conecte sua carteira MetaMask para continuar
              </p>
              <Button onClick={connectWallet} disabled={isConnecting} size="lg">
                <Wallet className="mr-2 h-5 w-5" />
                {isConnecting ? 'Conectando...' : 'Connect Wallet'}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Endereço conectado</p>
                  <p className="font-mono font-semibold">{truncateAddress(account)}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(account, 'Endereço')}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>

              {!isCorrectNetwork && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="flex items-center justify-between">
                    <span>Rede incorreta. Você precisa estar na Arbitrum Sepolia.</span>
                    <Button variant="outline" size="sm" onClick={switchNetwork}>
                      Switch to Arbitrum Sepolia
                    </Button>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </Card>

        {account && isCorrectNetwork && (
          <>
            {/* Card: USDC & Allowance */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">USDC & Allowance</h2>
                <Button variant="outline" size="sm" onClick={handleRefresh}>
                  <RefreshCcw className="h-4 w-4 mr-2" />
                  Atualizar
                </Button>
              </div>

              <div className="space-y-4">
                {/* Linha 1: Token Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Token</Label>
                    <p className="font-semibold">{symbol}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Decimais</Label>
                    <p className="font-semibold">{decimals}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Contrato USDC</Label>
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-sm">{truncateAddress(CONTRACTS.USDC)}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(CONTRACTS.USDC, 'Contrato USDC')}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Linha 2: Saldo e Allowance */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <Label className="text-muted-foreground">Saldo USDC</Label>
                    <p className="text-2xl font-bold">
                      {balances ? formatUSDC(balances.usdc, decimals) : '0.00'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Allowance Atual</Label>
                    <p className="text-2xl font-bold">
                      {allowance ? formatUSDC(allowance, decimals) : '0.00'}
                    </p>
                  </div>
                </div>

                {/* Spender Info */}
                <div className="pt-4 border-t">
                  <Label className="text-muted-foreground">Spender (PledgePlatform)</Label>
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-sm">{truncateAddress(CONTRACTS.PLATFORM)}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(CONTRACTS.PLATFORM, 'Spender')}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* Botões auxiliares */}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={handleMaxClick}>
                    Usar MAX
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowRevokeDialog(true)}
                    disabled={!allowance || allowance === 0n}
                  >
                    Zerar Allowance
                  </Button>
                </div>
              </div>
            </Card>

            {/* Card: Dar ATC (Approve) */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Dar ATC (Approve)</h2>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="amount">Valor em USDC</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.000001"
                    placeholder="Ex: 1.25"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    disabled={isApproving}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    USDC tem {decimals} decimais. 1 USDC = 1.000.000 base units.
                  </p>
                </div>

                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Spender:</strong> {truncateAddress(CONTRACTS.PLATFORM)}
                    <br />
                    Você está autorizando o PledgePlatform a movimentar este valor de USDC da sua carteira.
                  </AlertDescription>
                </Alert>

                <Button
                  onClick={handleApprove}
                  disabled={isApproving || !inputValue || txStatus !== 'idle'}
                  size="lg"
                  className="w-full"
                >
                  {txStatus === 'signing' && (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Assinando...
                    </>
                  )}
                  {txStatus === 'pending' && (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Pendente...
                    </>
                  )}
                  {txStatus === 'confirmed' && (
                    <>
                      <CheckCircle2 className="mr-2 h-5 w-5" />
                      Confirmado!
                    </>
                  )}
                  {txStatus === 'idle' && 'Aprovar'}
                </Button>

                {/* Status da Transação */}
                {txHash && (
                  <Alert>
                    <ExternalLink className="h-4 w-4" />
                    <AlertDescription>
                      <div className="flex items-center justify-between">
                        <div>
                          <strong>Transação:</strong>
                          <br />
                          <span className="font-mono text-xs">{truncateAddress(txHash)}</span>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                        >
                          <a
                            href={getExplorerUrl(txHash)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Ver no Arbiscan
                            <ExternalLink className="ml-2 h-3 w-3" />
                          </a>
                        </Button>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </Card>
          </>
        )}
      </div>

      {/* Dialog de confirmação para revogar */}
      <AlertDialog open={showRevokeDialog} onOpenChange={setShowRevokeDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Zerar Allowance?</AlertDialogTitle>
            <AlertDialogDescription>
              Você está prestes a zerar a allowance do PledgePlatform. Isso significa que o contrato não poderá mais movimentar seus USDC até que você aprove novamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isRevoking}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleRevoke} disabled={isRevoking}>
              {isRevoking ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Revogando...
                </>
              ) : (
                'Confirmar'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Index;
