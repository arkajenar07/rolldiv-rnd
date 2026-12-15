export const useBudget = () => {
  const totalBudget = useState('total-budget', () => 0)
  const usedBudget = useState('used-budget', () => 0)
  return { totalBudget, usedBudget }
}
