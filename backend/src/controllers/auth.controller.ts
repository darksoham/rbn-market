import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database.js';
import { IRegisterRequest, IAuthRequest } from '../types/index.js';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

const generateUserId = async (): Promise<string> => {
  const count = await prisma.user.count();
  return `RBN${1000 + count + 1}`;
};

export const register = async (req: Request, res: Response) => {
  try {
    const { fullName, email, mobile, password, sponsorId, placement } = req.body as IRegisterRequest;

    // Validation
    if (!fullName || !email || !mobile || !password || !sponsorId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate user ID
    const userId = await generateUserId();

    // Create user
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        mobile,
        password: hashedPassword,
        userId,
        sponsorId,
        leftPlaced: placement === 'left',
        rightPlaced: placement === 'right',
        rank: 'Rising Starter',
        status: 'active',
        directIncome: 0,
        levelIncome: 0,
        totalIncome: 0,
      },
    });

    // Create wallet
    await prisma.wallet.create({
      data: {
        userId: user.id,
        balance: 0,
        paidBalance: 0,
        pendingBalance: 0,
      },
    });

    // Create tree position
    if (sponsorId) {
      const sponsor = await prisma.user.findUnique({ where: { userId: sponsorId } });
      if (sponsor) {
        await prisma.treePosition.create({
          data: {
            userId: user.id,
            sponsorId: sponsor.id,
            position: placement,
            level: 1,
          },
        });
      }
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: 'user' },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        userId: user.userId,
        email: user.email,
        fullName: user.fullName,
      },
    });
  } catch (error: any) {
    console.error('Register error:', error);
    res.status(500).json({ error: error.message || 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as IAuthRequest;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'User account is inactive' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: 'user' },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        userId: user.userId,
        email: user.email,
        fullName: user.fullName,
        rank: user.rank,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Login failed' });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // TODO: Send reset link via email
    res.json({ message: 'Password reset link sent to email' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;

    // TODO: Verify token and reset password
    res.json({ message: 'Password reset successful' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Admin Auth
export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as IAuthRequest;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const admin = await prisma.adminUser.findUnique({ where: { email } });

    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (admin.twoFactorEnabled) {
      // Send 2FA verification
      return res.json({
        message: '2FA required',
        requiresTwoFactor: true,
        adminId: admin.id,
      });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: 'admin' },
      process.env.ADMIN_JWT_SECRET || 'admin-secret',
      { expiresIn: process.env.ADMIN_JWT_EXPIRE || '7d' }
    );

    res.json({
      message: 'Admin login successful',
      token,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const setup2FA = async (req: Request, res: Response) => {
  try {
    const adminId = req.admin?.id;

    const secret = speakeasy.generateSecret({
      name: 'RBN Market',
      issuer: 'RBN Market',
      length: 32,
    });

    const qrCode = await QRCode.toDataURL(secret.otpauth_url || '');

    // Store secret temporarily
    await prisma.adminUser.update({
      where: { id: adminId },
      data: { twoFactorSecret: secret.base32 },
    });

    res.json({
      message: '2FA setup initiated',
      qrCode,
      secret: secret.base32,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const verify2FA = async (req: Request, res: Response) => {
  try {
    const { adminId, token, otp } = req.body;

    const admin = await prisma.adminUser.findUnique({ where: { id: adminId } });

    if (!admin || !admin.twoFactorSecret) {
      return res.status(400).json({ error: 'Invalid 2FA setup' });
    }

    const verified = speakeasy.totp.verify({
      secret: admin.twoFactorSecret,
      encoding: 'base32',
      token: otp,
    });

    if (!verified) {
      return res.status(401).json({ error: 'Invalid OTP' });
    }

    // Enable 2FA
    await prisma.adminUser.update({
      where: { id: adminId },
      data: { twoFactorEnabled: true },
    });

    const jwtToken = jwt.sign(
      { id: admin.id, email: admin.email, role: 'admin' },
      process.env.ADMIN_JWT_SECRET || 'admin-secret',
      { expiresIn: process.env.ADMIN_JWT_EXPIRE || '7d' }
    );

    res.json({
      message: '2FA verified successfully',
      token: jwtToken,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const get2FAQRCode = async (req: Request, res: Response) => {
  try {
    const { adminId } = req.params;

    const admin = await prisma.adminUser.findUnique({ where: { id: adminId } });

    if (!admin) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    const secret = speakeasy.generateSecret({
      name: `RBN Market - ${admin.email}`,
      issuer: 'RBN Market',
    });

    const qrCode = await QRCode.toDataURL(secret.otpauth_url || '');

    res.json({
      qrCode,
      secret: secret.base32,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
