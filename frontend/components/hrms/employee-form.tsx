'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { hrmsApi } from '@/lib/api/hrms';
import { Employee, Department, Designation } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';

const employeeSchema = z.object({
  employeeId: z.string().min(2, 'Employee ID is required'),
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  mobile: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  joiningDate: z.string().min(1, 'Joining date is required'),
  leavingDate: z.string().optional(),
  departmentId: z.string().optional(),
  designationId: z.string().optional(),
  salary: z.number().optional(),
  status: z.enum(['active', 'inactive', 'terminated']),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  zipCode: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
});

type EmployeeFormData = z.infer<typeof employeeSchema>;

interface EmployeeFormProps {
  employee?: Employee | null;
  onSuccess: () => void;
}

export function EmployeeForm({ employee, onSuccess }: EmployeeFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: employee
      ? {
          employeeId: employee.employeeId,
          firstName: employee.firstName,
          lastName: employee.lastName,
          email: employee.email,
          phone: employee.phone,
          mobile: employee.mobile,
          dateOfBirth: employee.dateOfBirth
            ? new Date(employee.dateOfBirth).toISOString().split('T')[0]
            : undefined,
          gender: employee.gender,
          joiningDate: new Date(employee.joiningDate).toISOString().split('T')[0],
          leavingDate: employee.leavingDate
            ? new Date(employee.leavingDate).toISOString().split('T')[0]
            : undefined,
          departmentId: employee.departmentId,
          designationId: employee.designationId,
          salary: employee.salary,
          status: employee.status,
          address: employee.address,
          city: employee.city,
          state: employee.state,
          country: employee.country,
          zipCode: employee.zipCode,
          emergencyContactName: employee.emergencyContactName,
          emergencyContactPhone: employee.emergencyContactPhone,
        }
      : {
          status: 'active',
        },
  });

  const selectedDepartmentId = watch('departmentId');

  useEffect(() => {
    // Fetch departments for dropdown
    hrmsApi.getDepartments().then((response) => {
      setDepartments(response.data || []);
    });
  }, []);

  useEffect(() => {
    // Fetch designations when department is selected
    if (selectedDepartmentId && selectedDepartmentId !== 'none') {
      hrmsApi.getDesignations(selectedDepartmentId).then((response) => {
        setDesignations(response.data || []);
      });
    } else {
      setDesignations([]);
      setValue('designationId', undefined);
    }
  }, [selectedDepartmentId, setValue]);

  const onSubmit = async (data: EmployeeFormData) => {
    setIsLoading(true);
    try {
      if (employee) {
        await hrmsApi.updateEmployee(employee.id, data);
        toast.success('Employee updated successfully');
      } else {
        await hrmsApi.createEmployee(data);
        toast.success('Employee created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save employee');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="employeeId">Employee ID *</Label>
          <Input id="employeeId" {...register('employeeId')} />
          {errors.employeeId && (
            <p className="text-sm text-destructive">{errors.employeeId.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label>Joining Date *</Label>
          <DatePicker
            value={watch('joiningDate') ? new Date(watch('joiningDate') as string) : undefined}
            onChange={(date) => {
              setValue('joiningDate', date ? date.toISOString().split('T')[0] : '', { shouldValidate: true });
            }}
            placeholder="Select joining date"
          />
          {errors.joiningDate && (
            <p className="text-sm text-destructive">{errors.joiningDate.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">First Name *</Label>
          <Input id="firstName" {...register('firstName')} />
          {errors.firstName && (
            <p className="text-sm text-destructive">{errors.firstName.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Last Name *</Label>
          <Input id="lastName" {...register('lastName')} />
          {errors.lastName && (
            <p className="text-sm text-destructive">{errors.lastName.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input id="email" type="email" {...register('email')} />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" {...register('phone')} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Date of Birth</Label>
          <DatePicker
            value={watch('dateOfBirth') ? new Date(watch('dateOfBirth') as string) : undefined}
            onChange={(date) => {
              setValue('dateOfBirth', date ? date.toISOString().split('T')[0] : undefined);
            }}
            placeholder="Select date of birth"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="departmentId">Department</Label>
          <Select
            value={watch('departmentId') || undefined}
            onValueChange={(value) => setValue('departmentId', value === 'none' ? undefined : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {departments.map((dept) => (
                <SelectItem key={dept.id} value={dept.id}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="gender">Gender</Label>
          <Select
            value={watch('gender') || undefined}
            onValueChange={(value) => setValue('gender', value === 'none' ? undefined : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status *</Label>
          <Select
            value={watch('status')}
            onValueChange={(value) => setValue('status', value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="terminated">Terminated</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="salary">Salary</Label>
        <Input
          id="salary"
          type="number"
          step="0.01"
          {...register('salary', { valueAsNumber: true })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input id="address" {...register('address')} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" {...register('city')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State</Label>
          <Input id="state" {...register('state')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="zipCode">Zip Code</Label>
          <Input id="zipCode" {...register('zipCode')} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <Input id="country" {...register('country')} />
        </div>
        <div className="space-y-2">
          <Label>Leaving Date</Label>
          <DatePicker
            value={watch('leavingDate') ? new Date(watch('leavingDate') as string) : undefined}
            onChange={(date) => {
              setValue('leavingDate', date ? date.toISOString().split('T')[0] : undefined);
            }}
            placeholder="Select leaving date"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="emergencyContactName">Emergency Contact Name</Label>
          <Input id="emergencyContactName" {...register('emergencyContactName')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="emergencyContactPhone">Emergency Contact Phone</Label>
          <Input id="emergencyContactPhone" {...register('emergencyContactPhone')} />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : employee ? 'Update Employee' : 'Create Employee'}
        </Button>
      </div>
    </form>
  );
}

