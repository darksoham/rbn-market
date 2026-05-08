import { Request, Response } from 'express';
import { prisma } from '../config/database.js';
import ExcelJS from 'exceljs';

export const generateWeeklyPayout = async (req: Request, res: Response) => {
  try {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    // Get users with bank details and balance
    const users = await prisma.user.findMany({
      include: {
        wallet: true,
        bankDetail: true,
      },
    });

    const payouts = [];

    for (const user of users) {
      if (user.wallet && user.wallet.pendingBalance > 0 && user.bankDetail) {
        const payout = await prisma.payout.create({
          data: {
            userId: user.id,
            amount: user.wallet.pendingBalance,
            bankDetails: {
              accountHolder: user.bankDetail.accountHolder,
              accountNumber: user.bankDetail.accountNumber,
              ifsc: user.bankDetail.ifsc,
              bankName: user.bankDetail.bankName,
            },
            status: 'pending',
            weekStartDate: weekStart,
            weekEndDate: weekEnd,
          },
        });

        payouts.push(payout);
      }
    }

    res.json({
      message: 'Weekly payouts generated successfully',
      payoutCount: payouts.length,
      weekStart,
      weekEnd,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getPendingPayouts = async (req: Request, res: Response) => {
  try {
    const payouts = await prisma.payout.findMany({
      where: { status: 'pending' },
      include: { user: true },
      orderBy: { createdAt: 'asc' },
    });

    res.json(payouts);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const markPayoutPaid = async (req: Request, res: Response) => {
  try {
    const { payoutId } = req.params;

    const payout = await prisma.payout.update({
      where: { id: payoutId },
      data: { status: 'completed' },
      include: { user: true },
    });

    // Update wallet
    if (payout.user.id) {
      await prisma.wallet.update({
        where: { userId: payout.user.id },
        data: {
          paidBalance: { increment: payout.amount },
          pendingBalance: { decrement: payout.amount },
        },
      });
    }

    res.json({
      message: 'Payout marked as completed',
      payout,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const exportPayoutExcel = async (req: Request, res: Response) => {
  try {
    const payouts = await prisma.payout.findMany({
      where: { status: 'pending' },
      include: { user: true },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Payouts');

    // Add headers
    worksheet.columns = [
      { header: 'User ID', key: 'userId', width: 15 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Account Number', key: 'accountNumber', width: 20 },
      { header: 'IFSC', key: 'ifsc', width: 15 },
      { header: 'Bank Name', key: 'bankName', width: 20 },
      { header: 'Amount', key: 'amount', width: 15 },
    ];

    // Add data
    payouts.forEach((payout) => {
      worksheet.addRow({
        userId: payout.user.userId,
        name: payout.user.fullName,
        accountNumber: (payout.bankDetails as any).accountNumber,
        ifsc: (payout.bankDetails as any).ifsc,
        bankName: (payout.bankDetails as any).bankName,
        amount: payout.amount,
      });
    });

    // Style header
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFD3D3D3' },
    };

    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=payouts.xlsx');
    res.send(buffer);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getPayoutHistory = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const payouts = await prisma.payout.findMany({
      include: { user: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: Number(limit),
    });

    const total = await prisma.payout.count();

    res.json({
      payouts,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
