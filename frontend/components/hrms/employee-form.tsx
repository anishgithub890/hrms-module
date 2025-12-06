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
import { authApi } from '@/lib/api/auth';
import { Employee, Department, Designation, User } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Link2, Unlink, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const employeeSchema = z.object({
  employeeId: z.string().min(2, 'Employee ID is required'),
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional().or(z.literal('')),
  mobile: z.string().optional().or(z.literal('')),
  dateOfBirth: z.string().optional().or(z.literal('')),
  gender: z.string().optional().or(z.literal('')),
  joiningDate: z.string().min(1, 'Joining date is required'),
  leavingDate: z.string().optional().or(z.literal('')),
  departmentId: z.string().optional().or(z.literal('')),
  designationId: z.string().optional().or(z.literal('')),
  salary: z.any().optional(),
  status: z.enum(['active', 'inactive', 'terminated']),
  address: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  state: z.string().optional().or(z.literal('')),
  country: z.string().optional().or(z.literal('')),
  zipCode: z.string().optional().or(z.literal('')),
  emergencyContactName: z.string().optional().or(z.literal('')),
  emergencyContactPhone: z.string().optional().or(z.literal('')),
});

type EmployeeFormData = z.infer<typeof employeeSchema>;

interface EmployeeFormProps {
  employee?: Employee | null;
  onSuccess: () => void;
}

export function EmployeeForm({ employee, onSuccess }: EmployeeFormProps) {
  const { isCompanyAdmin, isSuperAdmin } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [isLinkingUser, setIsLinkingUser] = useState(false);
  const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(employee || null);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [unlinkDialogOpen, setUnlinkDialogOpen] = useState(false);
  const [userToLink, setUserToLink] = useState<User | null>(null);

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
            ? formatDateToLocalString(new Date(employee.dateOfBirth))
            : undefined,
          gender: employee.gender,
          joiningDate: formatDateToLocalString(new Date(employee.joiningDate)),
          leavingDate: employee.leavingDate
            ? formatDateToLocalString(new Date(employee.leavingDate))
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

  // Fetch users for linking (only in edit mode and if admin)
  useEffect(() => {
    if (employee?.id && (isCompanyAdmin() || isSuperAdmin())) {
      fetchUsers();
      // Set current linked user if exists
      if (employee.userId) {
        setSelectedUserId(employee.userId);
      }
    }
  }, [employee?.id, employee?.userId, isCompanyAdmin, isSuperAdmin]);

  // Update current employee when employee prop changes
  useEffect(() => {
    setCurrentEmployee(employee || null);
    if (employee?.userId) {
      setSelectedUserId(employee.userId);
    } else {
      setSelectedUserId('');
    }
  }, [employee]);

  const fetchUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const response = await authApi.getCompanyUsers({ page: 1, limit: 100 });
      setUsers(response.data || []);
    } catch (error: any) {
      console.error('Failed to fetch users:', error);
      toast.error('Failed to load users');
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleLinkUserClick = () => {
    if (!selectedUserId) return;
    const user = users.find(u => u.id === selectedUserId);
    if (user) {
      setUserToLink(user);
      setLinkDialogOpen(true);
    }
  };

  const handleLinkUserConfirm = async () => {
    if (!employee?.id || !selectedUserId) return;
    
    setIsLinkingUser(true);
    setLinkDialogOpen(false);
    try {
      await hrmsApi.linkEmployeeToUser(employee.id, selectedUserId);
      toast.success('Employee linked to user successfully');
      // Refresh employee data
      const updatedEmployee = await hrmsApi.getEmployee(employee.id);
      if (updatedEmployee.data) {
        setCurrentEmployee(updatedEmployee.data);
        if (updatedEmployee.data.userId) {
          setSelectedUserId(updatedEmployee.data.userId);
        }
      }
      setUserToLink(null);
      onSuccess(); // Refresh the list
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to link employee to user');
    } finally {
      setIsLinkingUser(false);
    }
  };

  const handleUnlinkUserClick = () => {
    setUnlinkDialogOpen(true);
  };

  const handleUnlinkUserConfirm = async () => {
    if (!employee?.id) return;
    
    setIsLinkingUser(true);
    setUnlinkDialogOpen(false);
    try {
      await hrmsApi.unlinkEmployeeFromUser(employee.id);
      toast.success('Employee unlinked from user successfully');
      // Refresh employee data
      const updatedEmployee = await hrmsApi.getEmployee(employee.id);
      if (updatedEmployee.data) {
        setCurrentEmployee(updatedEmployee.data);
      }
      setSelectedUserId('');
      onSuccess(); // Refresh the list
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to unlink employee from user');
    } finally {
      setIsLinkingUser(false);
    }
  };

  // Helper to parse optional number field
  const parseOptionalNumber = (val: any): number | undefined => {
    if (val === '' || val === null || val === undefined) return undefined;
    if (typeof val === 'number') return isNaN(val) ? undefined : (val >= 0 ? val : undefined);
    if (typeof val === 'string') {
      const num = parseFloat(val);
      return isNaN(num) ? undefined : (num >= 0 ? num : undefined);
    }
    return undefined;
  };

  const onSubmit = async (data: EmployeeFormData) => {
    setIsLoading(true);
    try {
      // Clean up the payload - convert empty strings to undefined for optional fields
      const payload: any = {
        employeeId: data.employeeId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        joiningDate: data.joiningDate,
        status: data.status,
      };

      // Handle optional string fields
      if (data.phone && data.phone.trim()) payload.phone = data.phone.trim();
      if (data.mobile && data.mobile.trim()) payload.mobile = data.mobile.trim();
      if (data.dateOfBirth && data.dateOfBirth.trim()) payload.dateOfBirth = data.dateOfBirth.trim();
      if (data.gender && data.gender.trim()) payload.gender = data.gender.trim();
      if (data.leavingDate && data.leavingDate.trim()) payload.leavingDate = data.leavingDate.trim();
      if (data.departmentId && data.departmentId.trim()) payload.departmentId = data.departmentId.trim();
      if (data.designationId && data.designationId.trim()) payload.designationId = data.designationId.trim();
      if (data.address && data.address.trim()) payload.address = data.address.trim();
      if (data.city && data.city.trim()) payload.city = data.city.trim();
      if (data.state && data.state.trim()) payload.state = data.state.trim();
      if (data.country && data.country.trim()) payload.country = data.country.trim();
      if (data.zipCode && data.zipCode.trim()) payload.zipCode = data.zipCode.trim();
      if (data.emergencyContactName && data.emergencyContactName.trim()) payload.emergencyContactName = data.emergencyContactName.trim();
      if (data.emergencyContactPhone && data.emergencyContactPhone.trim()) payload.emergencyContactPhone = data.emergencyContactPhone.trim();

      // Handle optional number field
      const salary = parseOptionalNumber(data.salary);
      if (salary !== undefined) payload.salary = salary;

      if (employee) {
        await hrmsApi.updateEmployee(employee.id, payload);
        toast.success('Employee updated successfully');
      } else {
        await hrmsApi.createEmployee(payload);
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
            value={watch('joiningDate') ? parseLocalDateString(watch('joiningDate') as string) : undefined}
            onChange={(date) => {
              setValue('joiningDate', date ? formatDateToLocalString(date) : '', { shouldValidate: true });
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
            value={watch('dateOfBirth') ? parseLocalDateString(watch('dateOfBirth') as string) : undefined}
            onChange={(date) => {
              setValue('dateOfBirth', date ? formatDateToLocalString(date) : undefined);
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
          {...register('salary', {
            setValueAs: (v) => {
              if (v === '' || v === null || v === undefined) return undefined;
              const num = typeof v === 'number' ? v : parseFloat(v);
              return isNaN(num) ? undefined : num;
            },
          })}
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
            value={watch('leavingDate') ? parseLocalDateString(watch('leavingDate') as string) : undefined}
            onChange={(date) => {
              setValue('leavingDate', date ? formatDateToLocalString(date) : undefined);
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

      {/* User Linking Section - Only show in edit mode and for admins */}
      {employee?.id && (isCompanyAdmin() || isSuperAdmin()) && (
        <div className="space-y-3 border-t pt-4">
          <div className="flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-primary" />
            <Label className="text-base font-semibold">Link User Account</Label>
          </div>
          <p className="text-sm text-muted-foreground">
            Link this employee to a user account so they can apply for leave requests and access their employee information.
          </p>

          {currentEmployee?.userId && currentEmployee?.user ? (
            <div className="p-4 bg-muted/50 border rounded-md space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Currently Linked User</p>
                  <p className="text-sm text-muted-foreground">
                    {currentEmployee.user.firstName} {currentEmployee.user.lastName} ({currentEmployee.user.email})
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleUnlinkUserClick}
                  disabled={isLinkingUser}
                >
                  <Unlink className="h-4 w-4 mr-1" />
                  Unlink
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="userId">Select User Account</Label>
              {isLoadingUsers ? (
                <p className="text-sm text-muted-foreground">Loading users...</p>
              ) : (
                <>
                  <Select
                    value={selectedUserId}
                    onValueChange={setSelectedUserId}
                  >
                    <SelectTrigger id="userId">
                      <SelectValue placeholder="Select a user account" />
                    </SelectTrigger>
                    <SelectContent>
                      {users
                        .filter(user => {
                          // Filter out users already linked to other employees
                          // (This is handled by backend, but we can show a better UX)
                          return true;
                        })
                        .map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.firstName} {user.lastName} ({user.email})
                            {user.isCompanyAdmin && (
                              <Badge variant="outline" className="ml-2">Admin</Badge>
                            )}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {selectedUserId && (
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={handleLinkUserClick}
                      disabled={isLinkingUser}
                    >
                      <Link2 className="h-4 w-4 mr-1" />
                      {isLinkingUser ? 'Linking...' : 'Link User'}
                    </Button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : employee ? 'Update Employee' : 'Create Employee'}
        </Button>
      </div>

      {/* Link User Confirmation Dialog */}
      <AlertDialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Link User Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to link this employee to the user account{' '}
              <strong>
                {userToLink?.firstName} {userToLink?.lastName} ({userToLink?.email})
              </strong>?
              <br />
              <br />
              This will allow the user to apply for leave requests and access their employee information.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setUserToLink(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleLinkUserConfirm}>
              Link User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Unlink User Confirmation Dialog */}
      <AlertDialog open={unlinkDialogOpen} onOpenChange={setUnlinkDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unlink User Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unlink this employee from the user account{' '}
              <strong>
                {currentEmployee?.user?.firstName} {currentEmployee?.user?.lastName} ({currentEmployee?.user?.email})
              </strong>?
              <br />
              <br />
              The user will no longer be able to apply for leave requests or access their employee information through their account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleUnlinkUserConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Unlink User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
}

