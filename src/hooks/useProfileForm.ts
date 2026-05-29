import { useState } from 'react';

interface Profile {
  name: string;
  monthly_salary: number;
  monthly_hours: number;
  work_schedule: Record<string, any>;
  bank_hours_mode: boolean;
}

export function useProfileForm(initialData: Partial<Profile> | null) {
  const [formData, setFormData] = useState<Partial<Profile>>(
    initialData || {
      name: '',
      monthly_salary: 0,
      monthly_hours: 220,
      work_schedule: {
        '0': { start: '00:00', end: '00:00', lunch: false, hours: 0, type: 'holiday' },
        '1': { start: '08:00', end: '16:00', lunch: false, hours: 8, type: 'work' },
        '2': { start: '08:00', end: '16:00', lunch: false, hours: 8, type: 'work' },
        '3': { start: '08:00', end: '16:00', lunch: false, hours: 8, type: 'work' },
        '4': { start: '08:00', end: '16:00', lunch: false, hours: 8, type: 'work' },
        '5': { start: '08:00', end: '16:00', lunch: false, hours: 8, type: 'work' },
        '6': { start: '08:00', end: '12:00', lunch: false, hours: 4, type: 'work' },
      },
      bank_hours_mode: false,
    }
  );

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDayScheduleChange = (day: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      work_schedule: {
        ...prev.work_schedule,
        [String(day)]: {
          ...(prev.work_schedule?.[String(day)] as any),
          [field]: value,
          hours: field === 'type' && value === 'holiday' ? 0 : (prev.work_schedule?.[String(day)] as any)?.hours,
        },
      },
    }));
  };

  return {
    formData,
    setFormData,
    handleInputChange,
    handleDayScheduleChange,
  };
}
