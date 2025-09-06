"use client"

import { useMemo } from "react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { format, eachDayOfInterval, startOfDay } from "date-fns"
import type { Transaction } from "@/lib/types"

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
});

export default function OverviewChart({ data }: { data: Transaction[] }) {

  const chartData = useMemo(() => {
    const incomeByDate: { [key: string]: number } = {}
    const expensesByDate: { [key: string]: number } = {}
    let minDate = new Date();
    let maxDate = new Date();

    if (data.length > 0) {
      minDate = new Date(Math.min(...data.map(t => new Date(t.date).getTime())));
      maxDate = new Date(Math.max(...data.map(t => new Date(t.date).getTime())));
    }
    
    if (minDate > maxDate) {
      [minDate, maxDate] = [maxDate, minDate]
    }


    data.forEach(t => {
      const dateStr = format(startOfDay(new Date(t.date)), "yyyy-MM-dd")
      if (t.type === "income") {
        incomeByDate[dateStr] = (incomeByDate[dateStr] || 0) + t.amount
      } else if (t.type === "expense") {
        expensesByDate[dateStr] = (expensesByDate[dateStr] || 0) + t.amount
      }
    });

    const interval = eachDayOfInterval({ start: minDate, end: maxDate });

    return interval.map(day => {
        const dateStr = format(day, "yyyy-MM-dd");
        return {
            date: format(day, 'MMM d'),
            income: incomeByDate[dateStr] || 0,
            expenses: expensesByDate[dateStr] || 0,
        }
    }).filter(d => d.income > 0 || d.expenses > 0);
  }, [data]);
  
  if(chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-[250px] text-muted-foreground">
        No data to display for the selected period.
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `₹${Number(value) / 1000}k`}
        />
        <Tooltip
            contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                borderColor: 'hsl(var(--border))'
            }}
            formatter={(value, name) => [currencyFormatter.format(value as number), name.charAt(0).toUpperCase() + name.slice(1)]}
        />
        <Bar dataKey="income" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
        <Bar dataKey="expenses" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
