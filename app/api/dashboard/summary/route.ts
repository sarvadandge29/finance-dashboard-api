import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { can } from '@/lib/permissions';
import { getCurrentUser } from '@/lib/auth';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    
    if (!user || !can(user.role, 'dashboard', 'read')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Fetch all non-deleted records
    const records = await prisma.record.findMany({
      where: { deletedAt: null },
      orderBy: { date: 'desc' }
    });

    // Calculate totals
    const totalIncome = records
      .filter(r => r.type === 'INCOME')
      .reduce((sum, r) => sum + Number(r.amount), 0);

    const totalExpenses = records
      .filter(r => r.type === 'EXPENSE')
      .reduce((sum, r) => sum + Number(r.amount), 0);

    const netBalance = totalIncome - totalExpenses;

    // Category-wise breakdown
    const categoryBreakdown: Record<string, { income: number; expense: number; total: number }> = {};
    
    records.forEach(record => {
      if (!categoryBreakdown[record.category]) {
        categoryBreakdown[record.category] = { income: 0, expense: 0, total: 0 };
      }
      
      const amount = Number(record.amount);
      if (record.type === 'INCOME') {
        categoryBreakdown[record.category].income += amount;
        categoryBreakdown[record.category].total += amount;
      } else {
        categoryBreakdown[record.category].expense += amount;
        categoryBreakdown[record.category].total -= amount;
      }
    });

    // Recent activity (last 10 transactions)
    const recentActivity = records.slice(0, 10).map(r => ({
      id: r.id,
      amount: Number(r.amount),
      type: r.type,
      category: r.category,
      date: r.date,
      description: r.description
    }));

    return NextResponse.json({
      totalIncome,
      totalExpenses,
      netBalance,
      categoryBreakdown,
      recentActivity,
      totalTransactions: records.length
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}