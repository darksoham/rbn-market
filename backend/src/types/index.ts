// User Types
export interface IUser {
  id: string;
  email: string;
  fullName: string;
  mobile: string;
  sponsorId?: string;
  leftPlaced: boolean;
  rightPlaced: boolean;
  userId: string;
  rank: string;
  status: 'active' | 'inactive';
  directIncome: number;
  levelIncome: number;
  totalIncome: number;
  createdAt: Date;
  updatedAt: Date;
}

// Authentication Types
export interface IAuthRequest {
  email: string;
  password: string;
}

export interface IRegisterRequest {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  sponsorId: string;
  placement: 'left' | 'right';
}

export interface IAuthResponse {
  token: string;
  user: Partial<IUser>;
}

// Admin Types
export interface IAdmin {
  id: string;
  email: string;
  password: string;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

// Tree Types
export interface ITreeNode {
  id: string;
  userId: string;
  sponsorId?: string;
  position: 'left' | 'right';
  level: number;
  leftChild?: ITreeNode;
  rightChild?: ITreeNode;
}

// E-Pin Types
export interface IEPin {
  id: string;
  pinCode: string;
  value: number;
  status: 'available' | 'used' | 'transferred';
  usedBy?: string;
  createdAt: Date;
}

export interface IEPinRequest {
  id: string;
  userId: string;
  quantity: number;
  totalAmount: number;
  screenshotUrl?: string;
  utrNumber: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Wallet Types
export interface IWallet {
  id: string;
  userId: string;
  balance: number;
  paidBalance: number;
  pendingBalance: number;
}

// Income Types
export interface IIncome {
  id: string;
  userId: string;
  fromUserId: string;
  amount: number;
  type: 'direct' | 'level1' | 'level2' | 'rank_bonus';
  level?: number;
  createdAt: Date;
}

// Payout Types
export interface IPayout {
  id: string;
  userId: string;
  amount: number;
  bankDetails: {
    accountHolder: string;
    accountNumber: string;
    ifsc: string;
    bankName: string;
  };
  status: 'pending' | 'processing' | 'completed' | 'failed';
  weekStartDate: Date;
  weekEndDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

// JWT Payload
export interface IJWTPayload {
  id: string;
  email: string;
  role: 'user' | 'admin';
}

// API Response
export interface IApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}
