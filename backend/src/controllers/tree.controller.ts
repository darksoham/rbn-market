import { Request, Response } from 'express';
import { prisma } from '../config/database.js';

export const getBinaryTree = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const treeData = await buildTreeStructure(user.id);

    res.json({
      root: {
        id: user.userId,
        name: user.fullName,
        rank: user.rank,
      },
      tree: treeData,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

const buildTreeStructure = async (userId: string): Promise<any> => {
  const leftChild = await prisma.treePosition.findFirst({
    where: { sponsorId: userId, position: 'left' },
    include: { user: true },
  });

  const rightChild = await prisma.treePosition.findFirst({
    where: { sponsorId: userId, position: 'right' },
    include: { user: true },
  });

  const treeStructure: any = {
    left: null,
    right: null,
  };

  if (leftChild) {
    treeStructure.left = {
      id: leftChild.user.userId,
      name: leftChild.user.fullName,
      rank: leftChild.user.rank,
      status: leftChild.user.status,
      children: await buildTreeStructure(leftChild.userId),
    };
  }

  if (rightChild) {
    treeStructure.right = {
      id: rightChild.user.userId,
      name: rightChild.user.fullName,
      rank: rightChild.user.rank,
      status: rightChild.user.status,
      children: await buildTreeStructure(rightChild.userId),
    };
  }

  return treeStructure;
};

export const getTeamMembers = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { level = 1 } = req.query;

    const members = await prisma.treePosition.findMany({
      where: { sponsorId: userId, level: Number(level) },
      include: { user: true },
    });

    res.json(
      members.map((m) => ({
        id: m.user.userId,
        name: m.user.fullName,
        position: m.position,
        rank: m.user.rank,
        status: m.user.status,
        joinDate: m.user.createdAt,
      }))
    );
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getDownline = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const downline = await getDownlineMembers(user.id);

    res.json({
      userId: user.userId,
      totalDownline: downline.length,
      members: downline,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

const getDownlineMembers = async (userId: string): Promise<any[]> => {
  const members: any[] = [];

  const directChildren = await prisma.treePosition.findMany({
    where: { sponsorId: userId },
    include: { user: true },
  });

  for (const child of directChildren) {
    members.push({
      userId: child.user.userId,
      name: child.user.fullName,
      rank: child.user.rank,
      position: child.position,
    });

    const childDownline = await getDownlineMembers(child.userId);
    members.push(...childDownline);
  }

  return members;
};

export const getTreeStatistics = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const downline = await getDownlineMembers(user.id);

    const leftCount = await prisma.treePosition.count({
      where: { sponsorId: userId, position: 'left' },
    });

    const rightCount = await prisma.treePosition.count({
      where: { sponsorId: userId, position: 'right' },
    });

    res.json({
      directMembers: leftCount + rightCount,
      leftTeam: leftCount,
      rightTeam: rightCount,
      totalDownline: downline.length,
      activeMembers: downline.filter((m) => m.status === 'active').length,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getAvailablePositions = async (req: Request, res: Response) => {
  try {
    const { sponsorId } = req.params;

    const sponsor = await prisma.user.findUnique({
      where: { userId: sponsorId },
    });

    if (!sponsor) {
      return res.status(404).json({ error: 'Sponsor not found' });
    }

    const leftPosition = await prisma.treePosition.findFirst({
      where: { sponsorId: sponsor.id, position: 'left' },
    });

    const rightPosition = await prisma.treePosition.findFirst({
      where: { sponsorId: sponsor.id, position: 'right' },
    });

    res.json({
      leftAvailable: !leftPosition,
      rightAvailable: !rightPosition,
      availablePositions: [
        ...(leftPosition ? [] : ['left']),
        ...(rightPosition ? [] : ['right']),
      ],
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
