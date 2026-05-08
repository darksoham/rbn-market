import { Request, Response } from 'express';
import { prisma } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const getDashboard = async (req: Request, res: Response) => {
  try {
    const totalUsers = await prisma.user.count();
    const activeUsers = await prisma.user.count({ where: { status: 'active' } });

    const totalIncomeResult = await prisma.income.aggregate({
      _sum: { amount: true },
    });

    const totalPayoutResult = await prisma.payout.aggregate({
      where: { status: 'completed' },
      _sum: { amount: true },
    });

    const totalEPins = await prisma.ePin.count();
    const pendingEPinRequests = await prisma.ePinRequest.count({
      where: { status: 'pending' },
    });

    res.json({
      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: totalUsers - activeUsers,
      },
      income: {
        total: totalIncomeResult._sum.amount || 0,
      },
      payouts: {
        total: totalPayoutResult._sum.amount || 0,
      },
      ePins: {
        total: totalEPins,
        pendingRequests: pendingEPinRequests,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { fullName: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { userId: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      skip,
      take: Number(limit),
      select: {
        id: true,
        userId: true,
        fullName: true,
        email: true,
        mobile: true,
        rank: true,
        status: true,
        directIncome: true,
        totalIncome: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const total = await prisma.user.count({ where });

    res.json({
      users,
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

export const getUserDetails = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        wallet: true,
        bankDetail: true,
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

export const updateUserStatus = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;

    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { status },
    });

    res.json({
      message: 'User status updated',
      user,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createEPins = async (req: Request, res: Response) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({ error: 'Invalid quantity' });
    }

    const ePins = [];
    for (let i = 0; i < quantity; i++) {
      const pinCode = `RBN${Date.now()}${Math.random().toString(36).substring(7).toUpperCase()}`;
      const ePin = await prisma.ePin.create({
        data: {
          pinCode,
          value: 1000,
          status: 'available',
        },
      });
      ePins.push(ePin);
    }

    res.status(201).json({
      message: `${quantity} E-Pins created successfully`,
      ePins,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getEPinRequests = async (req: Request, res: Response) => {
  try {
    const { status = 'pending', page = 1, limit = 20 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const requests = await prisma.ePinRequest.findMany({
      where: { status: status as string },
      include: { user: true },
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
    });

    const total = await prisma.ePinRequest.count({ where: { status: status as string } });

    res.json({
      requests,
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

export const approveEPinRequest = async (req: Request, res: Response) => {
  try {
    const { requestId } = req.params;

    const request = await prisma.ePinRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Update request status
    await prisma.ePinRequest.update({
      where: { id: requestId },
      data: { status: 'approved' },
    });

    // Create E-Pins
    for (let i = 0; i < request.quantity; i++) {
      const pinCode = `RBN${Date.now()}${Math.random().toString(36).substring(7).toUpperCase()}`;
      await prisma.ePin.create({
        data: {
          pinCode,
          value: 1000,
          status: 'available',
          userId: request.userId,
        },
      });
    }

    res.json({
      message: 'E-Pin request approved',
      pinsCreated: request.quantity,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const rejectEPinRequest = async (req: Request, res: Response) => {
  try {
    const { requestId } = req.params;
    const { reason } = req.body;

    const request = await prisma.ePinRequest.update({
      where: { id: requestId },
      data: {
        status: 'rejected',
        rejectionReason: reason,
      },
    });

    res.json({
      message: 'E-Pin request rejected',
      request,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getDailyJoinsReport = async (req: Request, res: Response) => {
  try {
    const { days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - Number(days));

    const joins = await prisma.user.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      select: {
        createdAt: true,
      },
    });

    // Group by date
    const dailyData: any = {};
    joins.forEach((join) => {
      const date = join.createdAt.toISOString().substring(0, 10);
      dailyData[date] = (dailyData[date] || 0) + 1;
    });

    res.json(dailyData);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getIncomeReport = async (req: Request, res: Response) => {
  try {
    const incomes = await prisma.income.groupBy({
      by: ['type'],
      _sum: { amount: true },
      _count: { id: true },
    });

    res.json(incomes);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getUserActivityReport = async (req: Request, res: Response) => {
  try {
    const activeUsers = await prisma.user.count({
      where: { status: 'active' },
    });

    const inactiveUsers = await prisma.user.count({
      where: { status: 'inactive' },
    });

    res.json({
      active: activeUsers,
      inactive: inactiveUsers,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getNotifications = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const notifications = await prisma.notification.findMany({
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
    });

    const total = await prisma.notification.count();

    res.json({
      notifications,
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

export const sendNotification = async (req: Request, res: Response) => {
  try {
    const { userId, message, type } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message required' });
    }

    if (userId) {
      // Send to specific user
      const notification = await prisma.notification.create({
        data: {
          userId,
          message,
          type: type || 'info',
        },
      });

      res.status(201).json({
        message: 'Notification sent',
        notification,
      });
    } else {
      // Send to all users
      const users = await prisma.user.findMany();
      const notifications = await Promise.all(
        users.map((user) =>
          prisma.notification.create({
            data: {
              userId: user.id,
              message,
              type: type || 'info',
            },
          })
        )
      );

      res.status(201).json({
        message: 'Notifications sent to all users',
        count: notifications.length,
      });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
