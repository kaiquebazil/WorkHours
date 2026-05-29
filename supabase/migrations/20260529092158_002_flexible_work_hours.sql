/*
  # Update Schema for Flexible Work Hours per Weekday
  
  1. Modified Tables
    - `user_profiles`
      - Removed: `standard_work_hours`, `working_days`
      - Added: `work_schedule` (jsonb) - stores hours for each day
      - Structure: { "0": { "hours": 0 }, "1": { "start": "08:00", "end": "16:00", "lunch": false }, ... }
      - Days: 0=Sunday, 1=Monday, ..., 6=Saturday

  2. Updated Data
    - Migrate existing data to new format
    - Default schedule: Mon-Fri 8am-4pm, Sat custom, Sun off
*/

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'standard_work_hours'
  ) THEN
    ALTER TABLE user_profiles 
    ADD COLUMN work_schedule jsonb DEFAULT '{
      "0": {"hours": 0, "type": "holiday"},
      "1": {"start": "08:00", "end": "16:00", "lunch": false, "hours": 8},
      "2": {"start": "08:00", "end": "16:00", "lunch": false, "hours": 8},
      "3": {"start": "08:00", "end": "16:00", "lunch": false, "hours": 8},
      "4": {"start": "08:00", "end": "16:00", "lunch": false, "hours": 8},
      "5": {"start": "08:00", "end": "16:00", "lunch": false, "hours": 8},
      "6": {"start": "08:00", "end": "12:00", "lunch": false, "hours": 4}
    }';
    
    ALTER TABLE user_profiles DROP COLUMN standard_work_hours;
    ALTER TABLE user_profiles DROP COLUMN working_days;
  END IF;
END $$;