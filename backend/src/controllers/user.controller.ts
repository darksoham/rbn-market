import { Request, Response } from 'express';
import { prisma } from '../config/database.js';
import bcrypt from 'bcryptjs';

export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        userId: true,
        email: true,
        fullName: true,
        mobile: true,
        rank: true,
        status: true,
        directIncome: true,
        levelIncome: true,
        totalIncome: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { fullName, mobile } = req.body;

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        fullName: fullName || undefined,
        mobile: mobile || undefined,
      },
      select: {
        id: true,
        userId: true,
        email: true,
        fullName: true,
        mobile: true,
      },
    });

    res.json({
      message: 'Profile updated successfully',
      user,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getDashboard = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const wallet = await prisma.wallet.findUnique({
      where: { userId },
    });

    const leftCount = await prisma.treePosition.count({
      where: {
        sponsorId: userId,
        position: 'left',
      },
    });

    const rightCount = await prisma.treePosition.count({
      where: {
        sponsorId: userId,
        position: 'right',
      },
    });

    const ePins = await prisma.ePin.findMany({
      where: { userId },
    });

    const activeEPins = ePins.filter((pin) => pin.status === 'available').length;
    const usedEPins = ePins.filter((pin) => pin.status === 'used').length;

    res.json({
      user: {
        id: user.id,
        userId: user.userId,
        fullName: user.fullName,
        rank: user.rank,
      },
      income: {
        direct: user.directIncome,
        level: user.levelIncome,
        total: user.totalIncome,
      },
      wallet: {
        balance: wallet?.balance || 0,
        paid: wallet?.paidBalance || 0,
        pending: wallet?.pendingBalance || 0,
      },
      team: {
        left: leftCount,
        right: rightCount,
        total: leftCount + rightCount,
      },
      ePins: {
        active: activeEPins,
        used: usedEPins,
        total: ePins.length,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getTeamStats = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const leftMembers = await prisma.treePosition.findMany({
      where: { sponsorId: userId, position: 'left' },
      include: { user: true },
    });

    const rightMembers = await prisma.treePosition.findMany({
      where: { sponsorId: userId, position: 'right' },
      include: { user: true },
    });

    res.json({
      leftTeam: leftMembers.map((m) => ({
        id: m.user.userId,
        name: m.user.fullName,
        status: m.user.status,
      })),
      rightTeam: rightMembers.map((m) => ({
        id: m.user.userId,
        name: m.user.fullName,
        status: m.user.status,
      })),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const addBankDetails = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { accountHolder, accountNumber, ifsc, bankName } = req.body;

    if (!accountHolder || !accountNumber || !ifsc || !bankName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const bankDetails = await prisma.bankDetail.create({
      data: {
        userId,
        accountHolder,
        accountNumber,
        ifsc,
        bankName,
      },
    });

    res.status(201).json({
      message: 'Bank details added successfully',
      bankDetails,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getBankDetails = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const bankDetails = await prisma.bankDetail.findUnique({
      where: { userId },
    });

    res.json(bankDetails || null);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateBankDetails = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { accountHolder, accountNumber, ifsc, bankName } = req.body;

    const bankDetails = await prisma.bankDetail.update({
      where: { userId },
      data: {
        accountHolder: accountHolder || undefined,
        accountNumber: accountNumber || undefined,
        ifsc: ifsc || undefined,
        bankName: bankName || undefined,
      },
    });

    res.json({
      message: 'Bank details updated successfully',
      bankDetails,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
