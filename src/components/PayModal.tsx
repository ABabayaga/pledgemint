import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { useQueryClient } from '@tanstack/react-query';
import { Pledge } from '@/hooks/usePledges';
import { useEthereum } from '@/hooks/useEthereum';
import { useAllowance } from '@/hooks/useAllowance';
import { getPlatformContract, getUsdcContract, CONTRACTS } from '@/lib/eth/contracts';
import { formatUSDC, calculateUsdcFromOunces, toBaseUnits, fromBaseUnits, getExplorerUrl } from '@/lib/format';
import { parseContractError } from '@/lib/errors';

const paySchema = z.object({
  amount: z.string()
    .min(1, 'Informe o valor')
    .refine((val) => parseFloat(val) > 0, 'Valor deve ser maior que zero'),
});

type PayForm = z.infer<typeof paySchema>;

interface PayModalProps {
  show: boolean;
  onClose: () => void;
  pledge: Pledge;
  priceRaw: bigint;
}

export function PayModal({ show, onClose, pledge, priceRaw }: PayModalProps) {
  const { signer, provider, account } = useEthereum();
  const queryClient = useQueryClient();
  const { data: allowance, refetch: refetchAllowance } = useAllowance(provider, account);
  
  const [isApproving, setIsApproving] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch } = useForm<PayForm>({
    resolver: zodResolver(paySchema),
  });

  const amountInput = watch('amount');
  const usdcTotal = calculateUsdcFromOunces(pledge.quantityInOunces, priceRaw);
  const amountBigInt = amountInput ? toBaseUnits(amountInput, 6) : 0n;
  const needsApproval = allowance !== undefined && amountBigInt > allowance;

  const handleApprove = async () => {
    if (!signer) return;

    setIsApproving(true);
    try {
      const usdcContract = getUsdcContract(signer);
      const tx = await usdcContract.approve(CONTRACTS.PLATFORM, amountBigInt);
      
      toast.info(
        <div>
          Aprovando USDC...{' '}
          <a href={getExplorerUrl(tx.hash)} target="_blank" rel="noopener noreferrer">
            Ver transação
          </a>
        </div>
      );

      await tx.wait();
      toast.success('Aprovação concluída com sucesso!');
      await refetchAllowance();
    } catch (error) {
      console.error('Erro ao aprovar:', error);
      toast.error(parseContractError(error));
    } finally {
      setIsApproving(false);
    }
  };

  const onSubmit = async (data: PayForm) => {
    if (!signer) return;

    if (needsApproval) {
      toast.warning('Você precisa aprovar o contrato primeiro.');
      return;
    }

    setIsPaying(true);
    try {
      const platformContract = getPlatformContract(signer);
      const amount = toBaseUnits(data.amount, 6);

      const tx = await platformContract.amortizePledge(amount, pledge.id);
      
      toast.info(
        <div>
          Processando pagamento...{' '}
          <a href={getExplorerUrl(tx.hash)} target="_blank" rel="noopener noreferrer">
            Ver transação
          </a>
        </div>
      );

      await tx.wait();
      toast.success('Pagamento realizado com sucesso!');
      
      // Invalidar queries para atualizar dados
      await queryClient.invalidateQueries({ queryKey: ['pledges', account] });
      await queryClient.invalidateQueries({ queryKey: ['balances', account] });
      await queryClient.invalidateQueries({ queryKey: ['allowance', account] });

      onClose();
    } catch (error) {
      console.error('Erro ao pagar:', error);
      toast.error(parseContractError(error));
    } finally {
      setIsPaying(false);
    }
  };

  if (!show) return null;

  return (
    <>
      <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">
                <i className="bi bi-cash-coin me-2"></i>
                Pagar Pledge #{pledge.id}
              </h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>

            <div className="modal-body">
              <div className="alert alert-info small">
                <strong>Dívida total:</strong> ${formatUSDC(usdcTotal, 6)} USDC
              </div>

              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="mb-3">
                  <label className="form-label">Valor a pagar (USDC)</label>
                  <input
                    type="number"
                    className={`form-control ${errors.amount ? 'is-invalid' : ''}`}
                    step="0.01"
                    placeholder="0.00"
                    {...register('amount')}
                  />
                  {errors.amount && (
                    <div className="invalid-feedback">{errors.amount.message}</div>
                  )}
                </div>

                {needsApproval && (
                  <div className="alert alert-warning small">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    Você precisa aprovar o contrato para gastar seus USDC primeiro.
                  </div>
                )}

                <div className="d-grid gap-2">
                  {needsApproval ? (
                    <button
                      type="button"
                      className="btn btn-warning"
                      onClick={handleApprove}
                      disabled={isApproving || !amountInput}
                    >
                      {isApproving ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Aprovando...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-circle me-2"></i>
                          Aprovar USDC
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={isPaying || !amountInput}
                    >
                      {isPaying ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Processando...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-send me-2"></i>
                          Confirmar Pagamento
                        </>
                      )}
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
