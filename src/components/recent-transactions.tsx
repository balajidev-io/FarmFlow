"use client"

import { format } from "date-fns"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Leaf,
  TrendingUp,
  TrendingDown,
  Tractor,
  Users,
  Wallet,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Transaction, Expense } from "@/lib/types"

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const getTransactionDetails = (transaction: Transaction) => {
  switch (transaction.type) {
    case "yield":
      return {
        icon: Leaf,
        title: `Yield: ${transaction.crop}`,
        value: `${transaction.quantity.toFixed(2)} kg`,
        badgeVariant: "secondary" as const,
        badgeText: "Yield",
      };
    case "income":
      return {
        icon: TrendingUp,
        title: `Sale: ${transaction.product}`,
        value: `+${currencyFormatter.format(transaction.amount)}`,
        valueClass: "text-green-600",
        badgeVariant: "default" as const,
        badgeText: "Income",
      };
    case "expense":
      const expense = transaction as Expense;
      let title = `Expense: ${expense.category}`;
      if (expense.category === 'Purchases' && expense.purchaseItem) {
          title = expense.purchaseItem;
      } else if (expense.category === 'Labour' && expense.labourTask) {
          title = expense.labourTask;
      }
      return {
        icon: TrendingDown,
        title,
        value: `-${currencyFormatter.format(expense.amount)}`,
        valueClass: "text-red-600",
        badgeVariant: "destructive" as const,
        badgeText: "Expense",
      };
  }
};

export default function RecentTransactions({ data }: { data: Transaction[] }) {
  const sortedData = [...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>
          A log of your most recent activities.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {sortedData.length > 0 ? (
          <div className="space-y-4 max-h-[400px] overflow-y-auto">
            {sortedData.slice(0, 10).map((transaction) => {
              const { icon: Icon, title, value, valueClass } = getTransactionDetails(transaction);
              return (
                <div key={transaction.id} className="flex items-center gap-4">
                  <div className="p-2 bg-muted rounded-full">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="grid gap-1 flex-1">
                    <p className="text-sm font-medium leading-none">{title}</p>
                    <p className="text-sm text-muted-foreground">{format(new Date(transaction.date), "MMM d, yyyy")}</p>
                  </div>
                  <div className={cn("ml-auto font-medium", valueClass)}>{value}</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <p>No transactions for this period.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
