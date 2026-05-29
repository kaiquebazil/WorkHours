/*
  # Add Holidays Table
  
  1. New Tables
    - `holidays` - Custom holidays per user and month
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `holiday_date` (date)
      - `holiday_name` (text, optional)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on holidays table
    - Users can only access their own holidays
*/

CREATE TABLE IF NOT EXISTS holidays (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  holiday_date date NOT NULL,
  holiday_name text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, holiday_date)
);

ALTER TABLE holidays ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own holidays"
  ON holidays FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own holidays"
  ON holidays FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own holidays"
  ON holidays FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);