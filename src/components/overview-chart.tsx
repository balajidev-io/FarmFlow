"use client"

import { useMemo } from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { format, eachDayOfInterval, startOfDay } from "date-fns"
import type { Transaction } from "@/lib/types"

export type ChartView = "P/L" | "Income" | "Expense";

interface OverviewChartProps {
    data: Transaction[];
    view: ChartView;
    currencyFormatter: Intl.NumberFormat;
}

export default function OverviewChart({ data, view, currencyFormatter }: OverviewChartProps) {

  const chartData = useMemo(() => {
    const dataByDate: { [key: string]: { income: number; expenses: number; profit: number } } = {}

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
      const dateStr = format(startOfDay(new Date(t.date)), "yyyy-MM-dd");
      if (!dataByDate[dateStr]) {
          dataByDate[dateStr] = { income: 0, expenses: 0, profit: 0 };
      }
      if (t.type === "income") {
        dataByDate[dateStr].income += t.amount;
      } else if (t.type === "expense") {
        dataByDate[dateStr].expenses += t.amount;
      }
    });

    const interval = eachDayOfInterval({ start: minDate, end: maxDate });

    return interval.map(day => {
        const dateStr = format(day, "yyyy-MM-dd");
        const dailyData = dataByDate[dateStr] || { income: 0, expenses: 0 };
        return {
            date: format(day, 'MMM d'),
            income: dailyData.income,
            expenses: dailyData.expenses,
            profit: dailyData.income - dailyData.expenses,
        }
    }).filter(d => d.income > 0 || d.expenses > 0);
  }, [data]);
  
  if(chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-[350px] text-muted-foreground">
        No data to display for the selected period.
      </div>
    )
  }
  
  const renderChart = () => {
      const currencySymbol = currencyFormatter.formatToParts(0).find(p => p.type === 'currency')?.value;
      switch(view) {
          case 'P/L':
              const minMax = chartData.reduce((acc, cur) => {
                  acc.min = Math.min(acc.min, cur.profit);
                  acc.max = Math.max(acc.max, cur.profit);
                  return acc;
              }, {min: 0, max: 0});
              
              const gradientOffset = () => {
                if (minMax.max <= 0) return 0;
                if (minMax.min >= 0) return 1;
                return minMax.max / (minMax.max - minMax.min);
              };
              const off = gradientOffset();

              return (
                <AreaChart data={chartData}>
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
                        tickFormatter={(value) => `${currencySymbol}${Number(value) / 1000}k`}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            borderColor: 'hsl(var(--border))'
                        }}
                        formatter={(value, name) => [currencyFormatter.format(value as number), name.charAt(0).toUpperCase() + name.slice(1)]}
                    />
                    <defs>
                        <linearGradient id="splitColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset={off} stopColor="hsl(var(--chart-1))" stopOpacity={1} />
                            <stop offset={off} stopColor="hsl(var(--chart-2))" stopOpacity={1} />
                        </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="profit" stroke="#8884d8" fill="url(#splitColor)" />
                </AreaChart>
              )
          case 'Income':
              return (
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
                    tickFormatter={(value) => `${currencySymbol}${Number(value) / 1000}k`}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            borderColor: 'hsl(var(--border))'
                        }}
                        formatter={(value, name) => [currencyFormatter.format(value as number), name.charAt(0).toUpperCase() + name.slice(1)]}
                    />
                    <Bar dataKey="income" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                </BarChart>
              )
          case 'Expense':
              return (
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
                    tickFormatter={(value) => `${currencySymbol}${Number(value) / 1000}k`}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            borderColor: 'hsl(var(--border))'
                        }}
                        formatter={(value, name) => [currencyFormatter.format(value as number), name.charAt(0).toUpperCase() + name.slice(1)]}
                    />
                    <Bar dataKey="expenses" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                </BarChart>
              )
      }
  }


  return (
    <ResponsiveContainer width="100%" height={350}>
      {renderChart()}
    </ResponsiveContainer>
  )
}
