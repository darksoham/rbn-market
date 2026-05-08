import { Request, Response } from 'express';
import { prisma } from '../config/database.js';

export const requestEPins = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { quantity, utrNumber } = req.body;
    const screenshot = req.file?.filename;

    if (!quantity || !utrNumber) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const totalAmount = quantity * 1000;

    const request = await prisma.ePinRequest.create({
      data: {
        userId,
        quantity,
        totalAmount,
        utrNumber,
        screenshotUrl: screenshot,
        status: 'pending',
      },
    });

    res.status(201).json({
      message: 'E-Pin request submitted successfully',
      request,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getUserEPins = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const ePins = await prisma.ePin.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    const active = ePins.filter((pin) => pin.status === 'available').length;
    const used = ePins.filter((pin) => pin.status === 'used').length;

    res.json({
      ePins,
      statistics: {
        total: ePins.length,
        active,
        used,
        transferred: ePins.filter((pin) => pin.status === 'transferred').length,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getEPinStatistics = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const ePins = await prisma.ePin.findMany({
      where: { userId },
    });

    const requests = await prisma.ePinRequest.findMany({
      where: { userId },
    });

    res.json({
      ePins: {
        total: ePins.length,
        active: ePins.filter((pin) => pin.status === 'available').length,
        used: ePins.filter((pin) => pin.status === 'used').length,
      },
      requests: {
        total: requests.length,
        pending: requests.filter((r) => r.status === 'pending').length,
        approved: requests.filter((r) => r.status === 'approved').length,
        rejected: requests.filter((r) => r.status === 'rejected').length,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const useEPin = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { pinCode } = req.body;

    const ePin = await prisma.ePin.findUnique({
      where: { pinCode },
    });

    if (!ePin) {
      return res.status(404).json({ error: 'E-Pin not found' });
    }

    if (ePin.userId !== userId) {
      return res.status(403).json({ error: 'E-Pin does not belong to you' });
    }

    if (ePin.status !== 'available') {
      return res.status(400).json({ error: 'E-Pin is not available' });
    }

    const updatedPin = await prisma.ePin.update({
      where: { pinCode },
      data: { status: 'used' },
    });

    res.json({
      message: 'E-Pin used successfully',
      ePin: updatedPin,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getTransferHistory = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const transfers = await prisma.ePin.findMany({
      where: {
        OR: [{ userId }, { transferredTo: userId }],
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(transfers);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
