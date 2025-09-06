"use client";

import * as React from "react";
import { useMemo, useState, useTransition } from "react";
import { DateRange } from "react-day-picker";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  addDays,
  format,
  isAfter,
  isBefore,
  startOfMonth,
  endOfMonth,
} from "date-fns";

import {
  Banknote,
  CalendarIcon,
  Leaf,
  PlusCircle,
  TrendingDown,
  TrendingUp,
  Users,
  Tractor,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

import { cn } from "@/lib/utils";
import type { Transaction, Yield, Income, Expense, FirestoreTransaction } from "@/lib/types";
import { DateRangePicker } from "@/components/date-range-picker";
import OverviewChart, { type ChartView } from "@/components/overview-chart";
import RecentTransactions from "@/components/recent-transactions";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { addTransaction, getTransactions } from "@/services/transactions";
import { useRouter } from "next/navigation";


// Schemas
const yieldSchema = z.object({
  date: z.date({ required_error: "A date is required." }),
  crop: z.enum(["Cardamom", "Other"]),
  quantity: z.coerce.number().min(0.1, "Quantity must be positive."),
  notes: z.string().optional(),
});

const incomeSchema = z.object({
  date: z.date({ required_error: "A date is required." }),
  product: z.enum(["Cardamom", "Other"]),
  quantity: z.coerce.number().min(0.1, "Quantity must be positive."),
  amount: z.coerce.number().min(1, "Amount must be positive."),
  notes: z.string().optional(),
});

const expenseSchema = z.object({
  date: z.date({ required_error: "A date is required." }),
  category: z.enum(["Purchases", "Labour", "Other Costs"]),
  amount: z.coerce.number().min(1, "Amount must be positive."),
  notes: z.string().optional(),
  purchaseItem: z.enum(["Fertilizer", "Pesticides", "Other"]).optional(),
  labourCount: z.coerce.number().min(1, "At least one labourer is required.").optional(),
  labourTask: z
    .enum([
      "Spraying",
      "Harvesting",
      "Fertilizer Application",
      "Planting",
      "Weeding",
      "Manure /others",
    ])
    .optional(),
});


export default function FarmFlowPage() {
  const [serverTransactions, setServerTransactions] = React.useState<Transaction[]>([]);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [chartView, setChartView] = useState<ChartView>("P/L");
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  React.useEffect(() => {
    getTransactions().then(setServerTransactions);
  }, []);

  const handleAddTransaction = async (
    transaction: Omit<Yield, "id" | "type"> | Omit<Income, "id" | "type"> | Omit<Expense, "id" | "type">,
    type: 'yield' | 'income' | 'expense'
  ) => {
    startTransition(async () => {
      const newTransaction = {
        ...transaction,
        type,
      } as FirestoreTransaction;
      
      await addTransaction(newTransaction);
      
      const updatedTransactions = await getTransactions();
      setServerTransactions(updatedTransactions);

      toast({
        title: "Success!",
        description: `${type.charAt(0).toUpperCase() + type.slice(1)} recorded successfully.`,
        className: 'bg-primary text-primary-foreground'
      });
      setDialogOpen(false);
      router.refresh();
    });
  };

  const filteredTransactions = useMemo(() => {
    return serverTransactions.filter((t) => {
      if (!dateRange?.from || !dateRange?.to) return true;
      const transactionDate = new Date(t.date);
      return (
        isAfter(transactionDate, addDays(dateRange.from, -1)) &&
        isBefore(transactionDate, addDays(dateRange.to, 1))
      );
    });
  }, [serverTransactions, dateRange]);
    
  const currencyFormatter = useMemo(() => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }), []);

  const { totalYield, totalIncome, totalExpenses, profitLoss } =
    useMemo(() => {
      let totalYield = 0;
      let totalIncome = 0;
      let totalExpenses = 0;

      for (const t of filteredTransactions) {
        if (t.type === "yield") {
          totalYield += t.quantity;
        } else if (t.type === "income") {
          totalIncome += t.amount;
        } else if (t.type === "expense") {
          totalExpenses += t.amount;
        }
      }
      return {
        totalYield,
        totalIncome,
        totalExpenses,
        profitLoss: totalIncome - totalExpenses,
      };
    }, [filteredTransactions]);

  return (
    <div className="flex min-h-screen w-full flex-col font-body">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <div className="flex items-center gap-2">
          <Tractor className="h-7 w-7 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight font-headline">FarmFlow</h1>
        </div>
        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
          <div className="ml-auto flex-1 sm:flex-initial">
             <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Entry
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[480px]">
                <DataEntryForms 
                  onSubmit={handleAddTransaction} 
                  isPending={isPending} 
                  currencyFormatter={currencyFormatter}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
            <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => setDateRange({from: addDays(new Date(), -7), to: new Date()})}>Last 7 Days</Button>
                <Button variant="outline" onClick={() => setDateRange({from: addDays(new Date(), -30), to: new Date()})}>Last 30 Days</Button>
                <DateRangePicker date={dateRange} setDate={setDateRange} />
            </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <SummaryCard icon={Leaf} title="Total Yield" value={`${totalYield.toFixed(2)} kg`} description="Dry quantity harvested" />
          <SummaryCard icon={TrendingUp} title="Total Income" value={currencyFormatter.format(totalIncome)} description="From all product sales" />
          <SummaryCard icon={TrendingDown} title="Total Expenses" value={currencyFormatter.format(totalExpenses)} description="Purchases, labor, and other costs" />
          <SummaryCard
            icon={Banknote}
            title="Profit / Loss"
            value={currencyFormatter.format(profitLoss)}
            description="Income minus expenses"
            isProfit={profitLoss >= 0}
          />
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle>Overview</CardTitle>
                <CardDescription>A visual summary of your income and expenses.</CardDescription>
              </div>
              <ToggleGroup type="single" value={chartView} onValueChange={(value) => value && setChartView(value as ChartView)} size="sm">
                  <ToggleGroupItem value="P/L">P/L</ToggleGroupItem>
                  <ToggleGroupItem value="Income">Income</ToggleGroupItem>
                  <ToggleGroupItem value="Expense">Expense</ToggleGroupItem>
              </ToggleGroup>
            </CardHeader>
            <CardContent className="pl-2">
              <OverviewChart data={filteredTransactions} view={chartView} currencyFormatter={currencyFormatter} />
            </CardContent>
          </Card>
          <RecentTransactions data={filteredTransactions} currencyFormatter={currencyFormatter} />
        </div>
      </main>
    </div>
  );
}

const SummaryCard = ({ icon: Icon, title, value, description, isProfit }: { icon: React.ElementType, title: string, value: string, description: string, isProfit?: boolean }) => (
    <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className={cn("text-2xl font-bold flex items-center gap-2", isProfit !== undefined ? (isProfit ? 'text-green-600' : 'text-red-600') : '')}>
        {isProfit !== undefined && (
            isProfit ? <TrendingUp className="h-6 w-6" /> : <TrendingDown className="h-6 w-6" />
        )}
        {value}
        </div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </CardContent>
  </Card>
)

const DataEntryForms = ({ onSubmit, isPending, currencyFormatter }: { onSubmit: Function, isPending?: boolean, currencyFormatter: Intl.NumberFormat }) => {
  const yieldForm = useForm<z.infer<typeof yieldSchema>>({
    resolver: zodResolver(yieldSchema),
    defaultValues: { crop: 'Cardamom', quantity: 0, notes: "", date: new Date() }
  });
  
  const incomeForm = useForm<z.infer<typeof incomeSchema>>({
    resolver: zodResolver(incomeSchema),
    defaultValues: { product: 'Cardamom', quantity: 0, amount: 0, notes: "", date: new Date() }
  });
  
  const expenseForm = useForm<z.infer<typeof expenseSchema>>({
    resolver: zodResolver(expenseSchema),
    defaultValues: { category: 'Purchases', amount: 0, notes: "", date: new Date() }
  });

  const onYieldSubmit = (values: z.infer<typeof yieldSchema>) => {
    onSubmit(values, 'yield');
    yieldForm.reset();
  };

  const onIncomeSubmit = (values: z.infer<typeof incomeSchema>) => {
    onSubmit(values, 'income');
    incomeForm.reset();
  };
  
  const onExpenseSubmit = (values: z.infer<typeof expenseSchema>) => {
    onSubmit(values, 'expense');
    expenseForm.reset();
  };

  const expenseCategory = useWatch({ control: expenseForm.control, name: 'category' });
  const currencySymbol = currencyFormatter.formatToParts(0).find(p => p.type === 'currency')?.value;

  return (
    <Tabs defaultValue="income" className="w-full">
      <DialogHeader>
        <DialogTitle>Add a New Entry</DialogTitle>
        <DialogDescription>
          Select the type of entry you want to add.
        </DialogDescription>
      </DialogHeader>
      <TabsList className="grid w-full grid-cols-3 mt-4">
        <TabsTrigger value="income"><TrendingUp className="w-4 h-4 mr-1 inline"/>Income</TabsTrigger>
        <TabsTrigger value="expense"><TrendingDown className="w-4 h-4 mr-1 inline"/>Expense</TabsTrigger>
        <TabsTrigger value="yield"><Leaf className="w-4 h-4 mr-1 inline"/>Yield</TabsTrigger>
      </TabsList>
      <TabsContent value="yield">
        <Form {...yieldForm}>
          <form onSubmit={yieldForm.handleSubmit(onYieldSubmit)} className="space-y-4 py-4">
            <EntryFormFields>
              <FormDateField control={yieldForm.control} name="date" label="Date of Harvest" />
              <FormSelectField control={yieldForm.control} name="crop" label="Crop Type" options={['Cardamom', 'Other']} placeholder="Select a crop" />
              <FormInputField control={yieldForm.control} name="quantity" label="Dry Quantity (kg)" type="number" placeholder="e.g., 12.5" />
              <FormTextareaField control={yieldForm.control} name="notes" label="Notes" placeholder="Optional notes about the harvest" />
            </EntryFormFields>
            <Button type="submit" className="w-full" disabled={isPending}>{isPending ? "Adding..." : "Add Yield"}</Button>
          </form>
        </Form>
      </TabsContent>
      <TabsContent value="income">
        <Form {...incomeForm}>
          <form onSubmit={incomeForm.handleSubmit(onIncomeSubmit)} className="space-y-4 py-4">
            <EntryFormFields>
              <FormDateField control={incomeForm.control} name="date" label="Date of Sale" />
              <FormSelectField control={incomeForm.control} name="product" label="Product Sold" options={['Cardamom', 'Other']} placeholder="Select a product" />
              <FormInputField control={incomeForm.control} name="quantity" label="Quantity Sold (kg)" type="number" placeholder="e.g., 10" />
              <FormInputField control={incomeForm.control} name="amount" label="Amount Received" type="number" placeholder="e.g., 15000" icon={<span className="text-muted-foreground">{currencySymbol}</span>} />
              <FormTextareaField control={incomeForm.control} name="notes" label="Notes" placeholder="Optional notes about the sale" />
            </EntryFormFields>
            <Button type="submit" className="w-full" disabled={isPending}>{isPending ? "Adding..." : "Add Income"}</Button>
          </form>
        </Form>
      </TabsContent>
      <TabsContent value="expense">
        <Form {...expenseForm}>
          <form onSubmit={expenseForm.handleSubmit(onExpenseSubmit)} className="space-y-4 py-4">
            <EntryFormFields>
              <FormDateField control={expenseForm.control} name="date" label="Date of Expense" />
              <FormSelectField control={expenseForm.control} name="category" label="Expense Category" options={['Purchases', 'Labour', 'Other Costs']} placeholder="Select a category" />

              {expenseCategory === 'Purchases' && (
                <FormSelectField control={expenseForm.control} name="purchaseItem" label="Item Type" options={['Fertilizer', 'Pesticides', 'Other']} placeholder="Select an item" />
              )}
              {expenseCategory === 'Labour' && (
                <>
                  <FormInputField control={expenseForm.control} name="labourCount" label="Labour Count" type="number" placeholder="e.g., 5" icon={<Users className="text-muted-foreground" />} />
                  <FormSelectField control={expenseForm.control} name="labourTask" label="Task Type" options={['Spraying', 'Harvesting', 'Fertilizer Application', 'Planting', 'Weeding', 'Manure /others']} placeholder="Select a task" />
                </>
              )}
              
              <FormInputField control={expenseForm.control} name="amount" label="Amount Spent" type="number" placeholder="e.g., 500" icon={<span className="text-muted-foreground">{currencySymbol}</span>} />
              <FormTextareaField control={expenseForm.control} name="notes" label="Notes" placeholder="Optional notes about the expense" />
            </EntryFormFields>
            <Button type="submit" className="w-full" disabled={isPending}>{isPending ? "Adding..." : "Add Expense"}</Button>
          </form>
        </Form>
      </TabsContent>
    </Tabs>
  );
}

const EntryFormFields = ({ children }: { children: React.ReactNode }) => (
  <div className="space-y-4 max-h-[60vh] overflow-y-auto p-1">{children}</div>
);

const FormInputField = ({ control, name, label, type, placeholder, icon }: any) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <div className="relative">
            {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2">{icon}</div>}
            <Input type={type} placeholder={placeholder} {...field} className={cn(icon ? 'pl-9' : '')} />
          </div>
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);

const FormSelectField = ({ control, name, label, options, placeholder }: any) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <Select onValueChange={field.onChange} defaultValue={field.value}>
          <FormControl>
            <SelectTrigger>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            {options.map((option: string) => (
              <SelectItem key={option} value={option}>{option}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
);

const FormTextareaField = ({ control, name, label, placeholder }: any) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Textarea placeholder={placeholder} className="resize-none" {...field} />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);

const FormDateField = ({ control, name, label }: any) => (
    <FormField
        control={control}
        name={name}
        render={({ field }) => (
            <FormItem className="flex flex-col">
                <FormLabel>{label}</FormLabel>
                <Popover>
                    <PopoverTrigger asChild>
                        <FormControl>
                        <Button
                            variant={"outline"}
                            className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                            )}
                        >
                            {field.value ? (
                            format(field.value, "PPP")
                            ) : (
                            <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                        </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date: Date) =>
                            date > new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                        />
                    </PopoverContent>
                </Popover>
                <FormMessage />
            </FormItem>
        )}
    />
);
