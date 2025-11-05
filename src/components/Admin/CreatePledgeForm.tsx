import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useEthereum } from '@/hooks/useEthereum';
import { getPlatformContract } from '@/lib/eth/contracts';
import { calculateUsdcFromOunces, formatUSDC, getExplorerUrl } from '@/lib/format';
import { parseContractError } from '@/lib/errors';

const pledgeSchema = z.object({
  pledgor: z.string()
    .min(1, 'Informe o endereço do pledgor')
    .regex(/^0x[a-fA-F0-9]{40}$/, 'Endereço inválido'),
  amount: z.string()
    .min(1, 'Informe a quantidade')
    .refine((val) => parseFloat(val) > 0, 'Quantidade deve ser maior que zero'),
  spread: z.string()
    .min(1, 'Informe o spread')
    .refine((val) => parseInt(val) >= 0, 'Spread deve ser >= 0'),
});

type PledgeForm = z.infer<typeof pledgeSchema>;

interface CreatePledgeFormProps {
  priceRaw: bigint;
}

export function CreatePledgeForm({ priceRaw }: CreatePledgeFormProps) {
  const { signer } = useEthereum();
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<PledgeForm>({
    resolver: zodResolver(pledgeSchema),
  });

  const amountInput = watch('amount');
  const estimatedUsdc = amountInput && !isNaN(parseFloat(amountInput))
    ? calculateUsdcFromOunces(BigInt(Math.floor(parseFloat(amountInput) * 100)), priceRaw)
    : 0n;

  const onSubmit = async (data: PledgeForm) => {
    if (!signer) {
      toast.error('Conecte sua carteira primeiro.');
      return;
    }

    setIsCreating(true);
    try {
      const platformContract = getPlatformContract(signer);
      
      // Converter amount para inteiro (onças * 100 para 2 casas decimais)
      const amountInt = Math.floor(parseFloat(data.amount) * 100);
      const spreadInt = parseInt(data.spread);

      const tx = await platformContract.pledgeRegistry(
        data.pledgor,
        amountInt,
        spreadInt
      );

      toast.info(
        <div>
          Criando pledge...{' '}
          <a href={getExplorerUrl(tx.hash)} target="_blank" rel="noopener noreferrer">
            Ver transação
          </a>
        </div>
      );

      await tx.wait();
      toast.success('Pledge criado com sucesso!');

      // Invalidar queries
      await queryClient.invalidateQueries({ queryKey: ['pledges'] });

      reset();
    } catch (error) {
      console.error('Erro ao criar pledge:', error);
      toast.error(parseContractError(error));
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <h5 className="card-title mb-4">
          <i className="bi bi-plus-circle me-2"></i>
          Criar Novo Pledge
        </h5>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-3">
            <label className="form-label">Endereço do Pledgor</label>
            <input
              type="text"
              className={`form-control ${errors.pledgor ? 'is-invalid' : ''}`}
              placeholder="0x..."
              {...register('pledgor')}
            />
            {errors.pledgor && (
              <div className="invalid-feedback">{errors.pledgor.message}</div>
            )}
          </div>

          <div className="row">
            <div className="col-md-6">
              <div className="mb-3">
                <label className="form-label">Quantidade (troy ounces)</label>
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
            </div>

            <div className="col-md-6">
              <div className="mb-3">
                <label className="form-label">Spread</label>
                <input
                  type="number"
                  className={`form-control ${errors.spread ? 'is-invalid' : ''}`}
                  placeholder="0"
                  {...register('spread')}
                />
                {errors.spread && (
                  <div className="invalid-feedback">{errors.spread.message}</div>
                )}
              </div>
            </div>
          </div>

          {amountInput && (
            <div className="alert alert-info mb-3">
              <div className="row">
                <div className="col-md-6">
                  <small>
                    <strong>Preço XAG atual:</strong> ${(Number(priceRaw) / 1e8).toFixed(2)}
                  </small>
                </div>
                <div className="col-md-6">
                  <small>
                    <strong>USDC estimado:</strong> ${formatUSDC(estimatedUsdc, 6)}
                  </small>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={isCreating}
          >
            {isCreating ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Criando Pledge...
              </>
            ) : (
              <>
                <i className="bi bi-plus-lg me-2"></i>
                Criar Pledge
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
