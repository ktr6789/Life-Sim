// Equal principal each month. Interest uses the opening balance, so the
// twelve monthly balances average halfway between months one and twelve.
export function monthlyPayment(debt: number, principal: number, rate: number) {
  return debt ? principal + (debt - 5.5 * principal) * rate : 0;
}
