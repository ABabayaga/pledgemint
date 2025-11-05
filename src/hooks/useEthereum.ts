import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider, JsonRpcSigner } from 'ethers';
import { getProvider, getSigner, switchToArbitrumSepolia, requestAccounts, ARBITRUM_SEPOLIA_CHAIN_ID } from '@/lib/eth/provider';
import { toast } from 'react-toastify';

export function useEthereum() {
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
  const [account, setAccount] = useState<string>('');
  const [chainId, setChainId] = useState<string>('');
  const [isConnecting, setIsConnecting] = useState(false);

  const updateAccount = useCallback(async () => {
    const prov = await getProvider();
    if (!prov) return;

    try {
      const accounts = await prov.listAccounts();
      if (accounts.length > 0) {
        const sign = await getSigner();
        setAccount(accounts[0].address);
        setSigner(sign);
      } else {
        setAccount('');
        setSigner(null);
      }
    } catch (error) {
      console.error('Erro ao atualizar conta:', error);
    }
  }, []);

  const updateChainId = useCallback(async () => {
    const prov = await getProvider();
    if (!prov) return;

    try {
      const network = await prov.getNetwork();
      setChainId('0x' + network.chainId.toString(16));
    } catch (error) {
      console.error('Erro ao atualizar chainId:', error);
    }
  }, []);

  const connectWallet = useCallback(async () => {
    setIsConnecting(true);
    try {
      const accounts = await requestAccounts();
      if (accounts.length > 0) {
        await updateAccount();
        await updateChainId();
        toast.success('Carteira conectada com sucesso!');
      }
    } catch (error) {
      console.error('Erro ao conectar carteira:', error);
      toast.error('Erro ao conectar carteira. Instale o Metamask.');
    } finally {
      setIsConnecting(false);
    }
  }, [updateAccount, updateChainId]);

  const switchNetwork = useCallback(async () => {
    const success = await switchToArbitrumSepolia();
    if (success) {
      toast.success('Rede alterada para Arbitrum Sepolia!');
      await updateChainId();
    } else {
      toast.error('Erro ao trocar de rede.');
    }
  }, [updateChainId]);

  useEffect(() => {
    const init = async () => {
      const prov = await getProvider();
      if (!prov) return;
      
      setProvider(prov);
      await updateAccount();
      await updateChainId();
    };

    init();

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', updateAccount);
      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', updateAccount);
      }
    };
  }, [updateAccount, updateChainId]);

  const isCorrectNetwork = chainId === ARBITRUM_SEPOLIA_CHAIN_ID;

  return {
    provider,
    signer,
    account,
    chainId,
    isConnecting,
    isCorrectNetwork,
    connectWallet,
    switchNetwork,
  };
}
