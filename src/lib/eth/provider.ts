import { BrowserProvider, JsonRpcSigner } from 'ethers';

declare global {
  interface Window {
    ethereum?: any;
  }
}

export const ARBITRUM_SEPOLIA_CHAIN_ID = '0x66eee'; // 421614 em decimal

export async function getProvider(): Promise<BrowserProvider | null> {
  if (typeof window === 'undefined' || !window.ethereum) {
    return null;
  }
  return new BrowserProvider(window.ethereum);
}

export async function getSigner(): Promise<JsonRpcSigner | null> {
  const provider = await getProvider();
  if (!provider) return null;
  return provider.getSigner();
}

export async function switchToArbitrumSepolia(): Promise<boolean> {
  if (!window.ethereum) return false;

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: ARBITRUM_SEPOLIA_CHAIN_ID }],
    });
    return true;
  } catch (switchError: any) {
    // Chain não adicionada, tentar adicionar
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: ARBITRUM_SEPOLIA_CHAIN_ID,
              chainName: 'Arbitrum Sepolia',
              nativeCurrency: {
                name: 'ETH',
                symbol: 'ETH',
                decimals: 18,
              },
              rpcUrls: ['https://sepolia-rollup.arbitrum.io/rpc'],
              blockExplorerUrls: ['https://sepolia.arbiscan.io/'],
            },
          ],
        });
        return true;
      } catch (addError) {
        console.error('Erro ao adicionar Arbitrum Sepolia:', addError);
        return false;
      }
    }
    console.error('Erro ao trocar para Arbitrum Sepolia:', switchError);
    return false;
  }
}

export async function requestAccounts(): Promise<string[]> {
  if (!window.ethereum) return [];
  try {
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    return accounts;
  } catch (error) {
    console.error('Erro ao conectar carteira:', error);
    return [];
  }
}
