export interface Project {
  id: string;
  projectId: string;
  projectName: string;
  clientName: string;
  location: string;
  startDate: string;
  expectedEndDate: string;
  status: 'Completed' | 'Discussion' | 'In Progress' | 'On Hold' | 'Cancelled';
  contractValue: number;
  createdAt?: string;
}

export interface Income {
  id: string;
  date: string;
  projectId: string;
  clientName: string;
  amountReceived: number;
  paymentMode: string;
  month: string;
}

export interface Expense {
  id: string;
  date: string;
  projectId: string;
  category: string;
  description: string;
  amount: number;
  paidBy: string;
  month: string;
}

export interface CompanyExpense {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  month: string;
}

export interface Partner {
  id: string;
  name: string;
  role: string;
  sharePercent: number;
  active: boolean;
  contactEmail?: string;
}

export interface MonthlyPL {
  month: string;
  totalIncome: number;
  projectExpenses: number;
  companyExpenses: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  cumulativeProfit: number;
}
