import { supabase } from './supabase';
import { Group, GroupMember, Expense } from './types';

export const dbOperations = {
  // Group operations
  async getGroupById(groupId: string) {
    const { data, error } = await supabase
      .from('groups')
      .select('*')
      .eq('id', groupId)
      .single();
    if (error) throw error;
    return data as Group;
  },

  async getUserGroups(userId: string) {
    const { data, error } = await supabase
      .from('group_members')
      .select('group_id, groups(*)')
      .eq('user_id', userId);
    if (error) throw error;
    return data?.map((gm: any) => gm.groups) as Group[];
  },

  async getGroupMembers(groupId: string) {
    const { data, error } = await supabase
      .from('group_members')
      .select('*, profiles(id, email, full_name, avatar_url)')
      .eq('group_id', groupId);
    if (error) throw error;
    // Normalize: map profiles → profile for consistent typing
    return (data as any[]).map((m) => ({
      ...m,
      profile: m.profiles ?? null,
    })) as unknown as GroupMember[];
  },

  async createGroup(userId: string, name: string, description: string) {
    const { data, error } = await supabase
      .from('groups')
      .insert([{ name, description, owner_id: userId }])
      .select()
      .single();
    if (error) throw error;

    // Add creator as owner
    await supabase
      .from('group_members')
      .insert([{ group_id: data.id, user_id: userId, role: 'owner' }]);

    return data as Group;
  },

  // Invite operations
  async generateInviteCode(groupId: string, userId: string) {
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const { data, error } = await supabase
      .from('group_invites')
      .insert([{
        group_id: groupId,
        invite_code: code,
        created_by: userId,
        expires_at: expiresAt.toISOString(),
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async acceptInvite(userId: string, inviteCode: string) {
    const { data: invite, error: inviteError } = await supabase
      .from('group_invites')
      .select('*')
      .eq('invite_code', inviteCode)
      .maybeSingle();

    if (inviteError) throw inviteError;
    if (!invite) throw new Error('Invite code not found');

    // Check if expired
    if (new Date(invite.expires_at) < new Date()) {
      throw new Error('Invite code has expired');
    }

    // Check if already a member
    const { data: existing } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', invite.group_id)
      .eq('user_id', userId)
      .maybeSingle();

    if (existing) throw new Error('You are already a member of this group');

    // Add user to group
    const { error: memberError } = await supabase
      .from('group_members')
      .insert([{ group_id: invite.group_id, user_id: userId, role: 'member' }]);

    if (memberError) throw memberError;

    return invite.group_id;
  },

  // Expense operations
  async getGroupExpenses(groupId: string) {
    const { data, error } = await supabase
      .from('expenses')
      .select('*, profiles(id, email, full_name, avatar_url), photos:expense_photos(*)')
      .eq('group_id', groupId)
      .order('date', { ascending: false });

    if (error) throw error;
    // Normalize: map profiles → payer for consistent typing
    return (data as any[]).map((e) => ({
      ...e,
      payer: e.profiles ?? null,
    })) as Expense[];
  },

  async createExpense(
    groupId: string,
    payerId: string,
    amount: number,
    category: string,
    description: string,
    date: string,
    notes?: string
  ) {
    const { data, error } = await supabase
      .from('expenses')
      .insert([{
        group_id: groupId,
        payer_id: payerId,
        amount,
        category,
        description,
        date,
        notes,
      }])
      .select()
      .single();

    if (error) throw error;
    return data as Expense;
  },

  async uploadReceiptPhoto(expenseId: string, file: File, groupId: string) {
    const fileName = `${groupId}/${expenseId}/${Date.now()}_${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from('receipts')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('receipts')
      .getPublicUrl(fileName);

    const { error: dbError } = await supabase
      .from('expense_photos')
      .insert([{ expense_id: expenseId, photo_url: data.publicUrl }]);

    if (dbError) throw dbError;

    return data.publicUrl;
  },

  async updateExpense(
    expenseId: string,
    amount: number,
    category: string,
    description: string,
    date: string,
    notes?: string
  ) {
    const { data, error } = await supabase
      .from('expenses')
      .update({ amount, category, description, date, notes: notes ?? null })
      .eq('id', expenseId)
      .select()
      .single();
    if (error) throw error;
    return data as Expense;
  },

  async deleteExpense(expenseId: string) {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', expenseId);
    if (error) throw error;
  },
};
