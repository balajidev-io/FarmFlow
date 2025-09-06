import { addDays } from "date-fns";
import type { Transaction } from "./types";

const today = new Date();

export const initialTransactions: Transaction[] = [
  {
    id: "income1",
    type: "income",
    date: addDays(today, -2),
    product: "Cardamom",
    quantity: 10,
    amount: 15000,
    notes: "First batch sale of the month",
  },
  {
    id: "expense1",
    type: "expense",
    category: "Labour",
    labourTask: "Harvesting",
    date: addDays(today, -3),
    amount: 3000,
    notes: "Wages for 3 workers",
  },
  {
    id: "yield1",
    type: "yield",
    date: addDays(today, -4),
    crop: "Cardamom",
    quantity: 12.5,
    notes: "Good quality harvest",
  },
  {
    id: "expense2",
    type: "expense",
    category: "Purchases",
    purchaseItem: "Fertilizer",
    date: addDays(today, -10),
    amount: 5500,
  },
    {
    id: "income2",
    type: "income",
    date: addDays(today, -15),
    product: "Other",
    quantity: 50,
    amount: 7500,
    notes: "Pepper sale",
  },
  {
    id: "expense3",
    type: "expense",
    category: "Other Costs",
    date: addDays(today, -20),
    amount: 1200,
    notes: "Transportation costs",
  },
];
