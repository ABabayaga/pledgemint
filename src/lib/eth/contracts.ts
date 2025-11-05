import { Contract, BrowserProvider, JsonRpcSigner } from 'ethers';
import PledgePlatformABI from '@/lib/abis/PledgePlatform.json';
import ERC20ABI from '@/lib/abis/ERC20.json';
import OracleABI from '@/lib/abis/Oracle.json';

// Endereços dos contratos com fallback
export const CONTRACTS = {
  PLATFORM: import.meta.env.NEXT_PUBLIC_PLATFORM || '0x955645DC7ED7118C6C46850A6C46eE37E0DDC42e',
  USDC: import.meta.env.NEXT_PUBLIC_USDC || '0x98Cc60C3aFC0808bBD9Ae7742146e084f77F1A2c',
  SILVER: import.meta.env.NEXT_PUBLIC_SILVER || '0xd87995305644d0B9A7DBe525541E6C74fb0331c6',
  XAG_ORACLE: import.meta.env.NEXT_PUBLIC_XAG_ORACLE || '0xFa048Bb0D9cAFD4e0AcA9C0BAEc8Ad002A670D1A',
  LENDING_POOL: import.meta.env.NEXT_PUBLIC_LENDING_POOL || '0x3Db62D9b9cd8DD1CcF9F95d1E4FD8487d24dA8C3',
};

export function getPlatformContract(signerOrProvider: JsonRpcSigner | BrowserProvider): Contract {
  return new Contract(CONTRACTS.PLATFORM, PledgePlatformABI, signerOrProvider);
}

export function getUsdcContract(signerOrProvider: JsonRpcSigner | BrowserProvider): Contract {
  return new Contract(CONTRACTS.USDC, ERC20ABI, signerOrProvider);
}

export function getSilverContract(signerOrProvider: JsonRpcSigner | BrowserProvider): Contract {
  return new Contract(CONTRACTS.SILVER, ERC20ABI, signerOrProvider);
}

export function getOracleContract(provider: BrowserProvider): Contract {
  return new Contract(CONTRACTS.XAG_ORACLE, OracleABI, provider);
}
