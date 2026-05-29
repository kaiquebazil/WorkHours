export interface UserProfile {
  id: string;
  user_id: string;
  name: string;
  monthly_salary: number;
  monthly_hours: number;
  work_schedule: Record<string, DaySchedule>;
  bank_hours_mode: boolean;
  created_at: string;
  updated_at: string;
}

export interface DaySchedule {
  start: string;
  end: string;
  lunch: boolean;
  hours: number;
  type: 'work' | 'holiday';
}

export interface WorkEntry {
  id: string;
  user_id: string;
  entry_date: string;
  entry_time: string;
  lunch_exit_time: string | null;
  lunch_return_time: string | null;
  exit_time: string;
  total_hours: number;
  extra_hours_50: number;
  extra_hours_100: number;
  day_type: string;
  created_at: string;
  updated_at: string;
}

export interface Holiday {
  id: string;
  user_id: string;
  holiday_date: string;
  holiday_name: string;
  created_at: string;
}

export interface MonthlyStats {
  totalHours: number;
  totalExtras50: number;
  totalExtras100: number;
  totalValue: number;
  negativeHours: number;
  bankHours: number;
}
