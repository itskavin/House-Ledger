export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  owner_id: string;
  created_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  role: 'owner' | 'member';
  joined_at: string;
  profile?: Profile;
}

export interface GroupInvite {
  id: string;
  group_id: string;
  invite_code: string;
  created_by: string;
  created_at: string;
  expires_at: string;
}

export interface Expense {
  id: string;
  group_id: string;
  payer_id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  notes?: string;
  created_at: string;
  payer?: Profile;
}

export interface ExpensePhoto {
  id: string;
  expense_id: string;
  photo_url: string;
  uploaded_at: string;
}
