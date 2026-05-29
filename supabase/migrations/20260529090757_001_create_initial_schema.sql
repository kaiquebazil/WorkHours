/*
  # Initial Schema for WorkHours App
  
  1. New Tables
    - `user_profiles` - User configuration and settings
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `name` (text)
      - `monthly_salary` (numeric)
      - `monthly_hours` (numeric)
      - `standard_work_hours` (text) - e.g., "08:00-17:00"
      - `lunch_break_minutes` (integer)
      - `working_days` (text[]) - days of week
      - `bank_hours_mode` (boolean) - true to accumulate, false to receive payment
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `work_entries` - Daily work logs
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `entry_date` (date)
      - `entry_time` (time)
      - `lunch_exit_time` (time, nullable)
      - `lunch_return_time` (time, nullable)
      - `exit_time` (time)
      - `total_hours` (numeric)
      - `extra_hours_50` (numeric)
      - `extra_hours_100` (numeric)
      - `day_type` (text) - "normal", "saturday", "sunday", "holiday"
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
  
  2. Security
    - Enable RLS on all tables
    - Users can only access their own data
*/

CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  monthly_salary numeric NOT NULL DEFAULT 0,
  monthly_hours numeric NOT NULL DEFAULT 220,
  standard_work_hours text NOT NULL DEFAULT '08:00-17:00',
  lunch_break_minutes integer NOT NULL DEFAULT 60,
  working_days text[] NOT NULL DEFAULT ARRAY['1','2','3','4','5'],
  bank_hours_mode boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS work_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_date date NOT NULL,
  entry_time time NOT NULL,
  lunch_exit_time time,
  lunch_return_time time,
  exit_time time NOT NULL,
  total_hours numeric,
  extra_hours_50 numeric DEFAULT 0,
  extra_hours_100 numeric DEFAULT 0,
  day_type text NOT NULL DEFAULT 'normal',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, entry_date)
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own entries"
  ON work_entries FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own entries"
  ON work_entries FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own entries"
  ON work_entries FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own entries"
  ON work_entries FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);