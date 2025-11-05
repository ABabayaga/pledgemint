// Mapeamento de erros comuns para mensagens amigáveis

export function parseContractError(error: any): string {
  const errorMessage = error?.message || error?.reason || error?.data?.message || String(error);

  // Erros conhecidos do contrato
  if (errorMessage.includes('This quantity is invalid')) {
    return 'Quantidade inválida. O valor deve ser maior que zero.';
  }
  
  if (errorMessage.includes('Address without registry')) {
    return 'Endereço sem registro. Verifique se o pledge foi criado corretamente.';
  }
  
  if (errorMessage.includes('Amount overflow')) {
    return 'Valor excede o saldo devedor. Reduza o valor do pagamento.';
  }
  
  if (errorMessage.includes('ERC20: insufficient allowance')) {
    return 'Aprovação insuficiente. Aprove o contrato primeiro.';
  }
  
  if (errorMessage.includes('ERC20: transfer amount exceeds balance')) {
    return 'Saldo insuficiente de USDC na carteira.';
  }
  
  if (errorMessage.includes('Only pledgee')) {
    return 'Apenas o pledgee pode executar esta ação.';
  }
  
  if (errorMessage.includes('user rejected')) {
    return 'Transação rejeitada pelo usuário.';
  }

  // Erro genérico
  return 'Erro ao processar transação. Verifique os dados e tente novamente.';
}
