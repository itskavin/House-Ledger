-- Create profiles table (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Create groups table
create table public.groups (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on groups
alter table public.groups enable row level security;

-- Create group_members table
create table public.group_members (
  id uuid default gen_random_uuid() primary key,
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(group_id, user_id)
);

-- Enable RLS on group_members
alter table public.group_members enable row level security;

-- Create group_invites table
create table public.group_invites (
  id uuid default gen_random_uuid() primary key,
  group_id uuid not null references public.groups(id) on delete cascade,
  invite_code text not null unique,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  expires_at timestamp with time zone not null
);

-- Enable RLS on group_invites
alter table public.group_invites enable row level security;

-- Create expenses table
create table public.expenses (
  id uuid default gen_random_uuid() primary key,
  group_id uuid not null references public.groups(id) on delete cascade,
  payer_id uuid not null references auth.users(id) on delete cascade,
  amount decimal(10, 2) not null,
  category text not null,
  description text not null,
  date timestamp with time zone not null,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on expenses
alter table public.expenses enable row level security;

-- Create expense_photos table
create table public.expense_photos (
  id uuid default gen_random_uuid() primary key,
  expense_id uuid not null references public.expenses(id) on delete cascade,
  photo_url text not null,
  uploaded_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on expense_photos
alter table public.expense_photos enable row level security;

-- RLS Policies for profiles
create policy "Public profiles are viewable by everyone" on public.profiles
  for select using (true);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- RLS Policies for groups
create policy "Group members can view group" on public.groups
  for select using (
    id in (
      select group_id from public.group_members where user_id = auth.uid()
    )
  );

create policy "Only owner can update group" on public.groups
  for update using (
    auth.uid() = owner_id and
    id in (
      select group_id from public.group_members where user_id = auth.uid()
    )
  );

create policy "Users can create groups" on public.groups
  for insert with check (auth.uid() = owner_id);

-- RLS Policies for group_members
create policy "Group members can view members" on public.group_members
  for select using (
    group_id in (
      select group_id from public.group_members where user_id = auth.uid()
    )
  );

create policy "Users can join via invite" on public.group_members
  for insert with check (auth.uid() = user_id);

-- RLS Policies for group_invites
create policy "Group members can view invites" on public.group_invites
  for select using (
    group_id in (
      select group_id from public.group_members where user_id = auth.uid()
    )
  );

create policy "Users can create invites for their groups" on public.group_invites
  for insert with check (
    auth.uid() = created_by and
    group_id in (
      select id from public.groups where owner_id = auth.uid()
    )
  );

-- RLS Policies for expenses
create policy "Group members can view expenses" on public.expenses
  for select using (
    group_id in (
      select group_id from public.group_members where user_id = auth.uid()
    )
  );

create policy "Group members can create expenses" on public.expenses
  for insert with check (
    auth.uid() = payer_id and
    group_id in (
      select group_id from public.group_members where user_id = auth.uid()
    )
  );

create policy "Expense creator can update expense" on public.expenses
  for update using (auth.uid() = payer_id);

-- RLS Policies for expense_photos
create policy "Group members can view photos" on public.expense_photos
  for select using (
    expense_id in (
      select id from public.expenses where group_id in (
        select group_id from public.group_members where user_id = auth.uid()
      )
    )
  );

-- Create receipts storage bucket
insert into storage.buckets (id, name, public) values ('receipts', 'receipts', true);

-- RLS Policy for receipts storage
create policy "Authenticated users can upload receipts" on storage.objects
  for insert to authenticated with check (bucket_id = 'receipts');

create policy "Public can view receipts" on storage.objects
  for select using (bucket_id = 'receipts');
