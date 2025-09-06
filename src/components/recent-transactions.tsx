"use client"

import * as React from "react"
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
import type { Transaction, Expense, TransactionType } from "@/lib/types"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"


type FilterType = "all" | TransactionType;

export default function RecentTransactions({ data, currencyFormatter }: { data: Transaction[], currencyFormatter: Intl.NumberFormat }) {
  const [filter, setFilter] = React.useState<FilterType>("all");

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

  const filteredData = React.useMemo(() => {
    const sorted = [...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    if (filter === 'all') {
      return sorted;
    }
    return sorted.filter(transaction => transaction.type === filter);
  }, [data, filter]);
  
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
            <div>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>
                A log of your most recent activities.
                </CardDescription>
            </div>
            <ToggleGroup 
                type="single" 
                defaultValue="all"
                value={filter}
                onValueChange={(value: FilterType) => value && setFilter(value)} 
                size="sm"
                className="w-full sm:w-auto"
            >
                <ToggleGroupItem value="all" className="w-full">All</ToggleGroupItem>
                <ToggleGroupItem value="income" className="w-full">Income</ToggleGroupItem>
                <ToggleGroupItem value="expense" className="w-full">Expense</ToggleGroupItem>
                <ToggleGroupItem value="yield" className="w-full">Yield</ToggleGroupItem>
            </ToggleGroup>
        </div>
      </CardHeader>
      <CardContent>
        {filteredData.length > 0 ? (
          <div className="space-y-4 max-h-[400px] overflow-y-auto">
            {filteredData.slice(0, 10).map((transaction) => {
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
            <p>No transactions for this period or filter.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
