import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { can } from '@/lib/permissions';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    
    if (!user || !can(user.role, 'dashboard', 'read')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'monthly'; // 'weekly' or 'monthly'

    const records = await prisma.record.findMany({
      where: { deletedAt: null },
      orderBy: { date: 'asc' }
    });

    const trends: Record<string, { income: number; expense: number; net: number }> = {};

    records.forEach(record => {
      const date = new Date(record.date);
      let key: string;

      if (period === 'weekly') {
        // Get week number
        const weekNumber = getWeekNumber(date);
        key = `${date.getFullYear()}-W${weekNumber}`;
      } else {
        // Monthly
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      }

      if (!trends[key]) {
        trends[key] = { income: 0, expense: 0, net: 0 };
      }

      const amount = Number(record.amount);
      if (record.type === 'INCOME') {
        trends[key].income += amount;
      } else {
        trends[key].expense += amount;
      }
      trends[key].net = trends[key].income - trends[key].expense;
    });

    return NextResponse.json({
      period,
      trends: Object.entries(trends).map(([period, data]) => ({
        period,
        ...data
      }))
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}