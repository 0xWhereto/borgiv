const SUCCESS_FEE_RATE = 0.1;

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateSuccessFee(grossSaleAmount: number) {
  const platformFeeAmount = roundMoney(grossSaleAmount * SUCCESS_FEE_RATE);
  const sellerNetAmount = roundMoney(grossSaleAmount - platformFeeAmount);

  return {
    grossSaleAmount: roundMoney(grossSaleAmount),
    platformFeeAmount,
    sellerNetAmount,
    successFeeRate: SUCCESS_FEE_RATE,
  };
}
