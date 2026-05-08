import { Request, Response } from 'express';
import { prisma } from '../config/database.js';

export const getBalance = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const wallet = await prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }

    res.json(wallet);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getTransactions = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { page = 1, limit = 20 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const transactions = await prisma.income.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: Number(limit),
    });

    const total = await prisma.income.count({ where: { userId } });

    res.json({
      transactions,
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

export const getIncomeBreakdown = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const directIncome = await prisma.income.aggregate({
      where: { userId, type: 'direct' },
      _sum: { amount: true },
    });

    const level1Income = await prisma.income.aggregate({
      where: { userId, type: 'level1' },
      _sum: { amount: true },
    });

    const level2Income = await prisma.income.aggregate({
      where: { userId, type: 'level2' },
      _sum: { amount: true },
    });

    const rankBonus = await prisma.income.aggregate({
      where: { userId, type: 'rank_bonus' },
      _sum: { amount: true },
    });

    res.json({
      direct: directIncome._sum.amount || 0,
      level1: level1Income._sum.amount || 0,
      level2: level2Income._sum.amount || 0,
      rankBonus: rankBonus._sum.amount || 0,
      total: (directIncome._sum.amount || 0) + (level1Income._sum.amount || 0) + (level2Income._sum.amount || 0) + (rankBonus._sum.amount || 0),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getMonthlyReport = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const incomes = await prisma.income.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    // Group by month
    const monthlyData: any = {};
    incomes.forEach((income) => {
      const month = income.createdAt.toISOString().substring(0, 7);
      if (!monthlyData[month]) {
        monthlyData[month] = 0;
      }
      monthlyData[month] += income.amount;
    });

    res.json(monthlyData);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
