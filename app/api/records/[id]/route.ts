import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { updateRecordSchema } from '@/lib/validators';
import { can } from '@/lib/permissions';
import { getCurrentUser } from '@/lib/auth';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    
    if (!user || !can(user.role, 'records', 'read')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const record = await prisma.record.findFirst({
      where: {
        id: params.id,
        deletedAt: null
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    if (!record) {
      return NextResponse.json(
        { error: 'Record not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(record);
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    
    if (!user || !can(user.role, 'records', 'update')) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validated = updateRecordSchema.parse(body);

    const existingRecord = await prisma.record.findFirst({
      where: { id: params.id, deletedAt: null }
    });

    if (!existingRecord) {
      return NextResponse.json(
        { error: 'Record not found' },
        { status: 404 }
      );
    }

    const record = await prisma.record.update({
      where: { id: params.id },
      data: {
        ...(validated.amount && { amount: new Prisma.Decimal(validated.amount) }),
        ...(validated.type && { type: validated.type }),
        ...(validated.category && { category: validated.category }),
        ...(validated.date && { date: new Date(validated.date) }),
        ...(validated.description !== undefined && { description: validated.description })
      }
    });

    return NextResponse.json(record);
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    
    if (!user || !can(user.role, 'records', 'delete')) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    const existingRecord = await prisma.record.findFirst({
      where: { id: params.id, deletedAt: null }
    });

    if (!existingRecord) {
      return NextResponse.json(
        { error: 'Record not found' },
        { status: 404 }
      );
    }

    // Soft delete
    await prisma.record.update({
      where: { id: params.id },
      data: { deletedAt: new Date() }
    });

    return NextResponse.json(
      { message: 'Record deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}