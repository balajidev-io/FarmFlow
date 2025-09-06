export type Transaction = Yield | Income | Expense;
export type FirestoreTransaction = FirestoreYield | FirestoreIncome | FirestoreExpense;

export type TransactionType = 'yield' | 'income' | 'expense';

interface BaseTransaction {
  id: string;
  date: Date;
  notes?: string;
  type: TransactionType;
}

export interface Yield extends BaseTransaction {
  type: 'yield';
  crop: 'Cardamom' | 'Other';
  quantity: number; // in kg
}

export interface Income extends BaseTransaction {
  type: 'income';
  product: 'Cardamom' | 'Other';
  quantity: number; // in kg
  amount: number;
}

export type ExpenseCategory = 'Purchases' | 'Labour' | 'Other Costs';
export type PurchaseItem = 'Fertilizer' | 'Pesticides' | 'Other';
export type LabourTask = 'Spraying' | 'Harvesting' | 'Fertilizer Application' | 'Planting' | 'Weeding' | 'Manure /others';

export interface Expense extends BaseTransaction {
  type: 'expense';
  category: ExpenseCategory;
  purchaseItem?: PurchaseItem;
  labourTask?: LabourTask;
  labourCount?: number;
  amount: number;
}

// Types for Firestore (omitting 'id' as it's the document ID)
type OmitId<T> = Omit<T, 'id'>;
export type FirestoreYield = OmitId<Yield>;
export type FirestoreIncome = OmitId<Income>;
export type FirestoreExpense = OmitId<Expense>;
