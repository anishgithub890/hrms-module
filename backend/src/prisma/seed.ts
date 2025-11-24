import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create Super Admin Company
  const superAdminCompany = await prisma.company.upsert({
    where: { slug: 'super-admin' },
    update: {},
    create: {
      name: 'Super Admin Company',
      slug: 'super-admin',
      email: 'admin@hrmscrm.com',
      maxUsers: 9999,
      currentUserCount: 0,
      subscriptionPlan: 'enterprise',
      isActive: true,
    },
  });

  // Create Permissions
  const permissions = [
    // CRM Permissions
    { name: 'Create Leads', slug: 'crm.leads.create', module: 'crm' },
    { name: 'Read Leads', slug: 'crm.leads.read', module: 'crm' },
    { name: 'Update Leads', slug: 'crm.leads.update', module: 'crm' },
    { name: 'Delete Leads', slug: 'crm.leads.delete', module: 'crm' },
    { name: 'Convert Leads', slug: 'crm.leads.convert', module: 'crm' },
    { name: 'Create Contacts', slug: 'crm.contacts.create', module: 'crm' },
    { name: 'Read Contacts', slug: 'crm.contacts.read', module: 'crm' },
    { name: 'Update Contacts', slug: 'crm.contacts.update', module: 'crm' },
    { name: 'Delete Contacts', slug: 'crm.contacts.delete', module: 'crm' },
    { name: 'Create Deals', slug: 'crm.deals.create', module: 'crm' },
    { name: 'Read Deals', slug: 'crm.deals.read', module: 'crm' },
    { name: 'Update Deals', slug: 'crm.deals.update', module: 'crm' },
    { name: 'Delete Deals', slug: 'crm.deals.delete', module: 'crm' },
    { name: 'Create Activities', slug: 'crm.activities.create', module: 'crm' },
    { name: 'Read Activities', slug: 'crm.activities.read', module: 'crm' },
    { name: 'Update Activities', slug: 'crm.activities.update', module: 'crm' },
    { name: 'Delete Activities', slug: 'crm.activities.delete', module: 'crm' },
    
    // HRMS Permissions
    { name: 'Create Employees', slug: 'hrms.employees.create', module: 'hrms' },
    { name: 'Read Employees', slug: 'hrms.employees.read', module: 'hrms' },
    { name: 'Update Employees', slug: 'hrms.employees.update', module: 'hrms' },
    { name: 'Delete Employees', slug: 'hrms.employees.delete', module: 'hrms' },
    { name: 'Create Departments', slug: 'hrms.departments.create', module: 'hrms' },
    { name: 'Read Departments', slug: 'hrms.departments.read', module: 'hrms' },
    { name: 'Update Departments', slug: 'hrms.departments.update', module: 'hrms' },
    { name: 'Delete Departments', slug: 'hrms.departments.delete', module: 'hrms' },
    { name: 'Create Attendance', slug: 'hrms.attendance.create', module: 'hrms' },
    { name: 'Read Attendance', slug: 'hrms.attendance.read', module: 'hrms' },
    { name: 'Create Leave', slug: 'hrms.leave.create', module: 'hrms' },
    { name: 'Read Leave', slug: 'hrms.leave.read', module: 'hrms' },
    { name: 'Approve Leave', slug: 'hrms.leave.approve', module: 'hrms' },
    { name: 'Create Payroll', slug: 'hrms.payroll.create', module: 'hrms' },
    { name: 'Read Payroll', slug: 'hrms.payroll.read', module: 'hrms' },
    { name: 'Process Payroll', slug: 'hrms.payroll.process', module: 'hrms' },
  ];

  for (const perm of permissions) {
    await prisma.permission.upsert({
      where: { slug: perm.slug },
      update: {},
      create: perm,
    });
  }

  // Create Super Admin Role
  const superAdminRole = await prisma.role.upsert({
    where: {
      companyId_slug: {
        companyId: superAdminCompany.id,
        slug: 'super_admin',
      },
    },
    update: {},
    create: {
      name: 'Super Admin',
      slug: 'super_admin',
      description: 'Super administrator with all permissions',
      companyId: superAdminCompany.id,
      isSystem: true,
    },
  });

  // Assign all permissions to super admin role
  const allPermissions = await prisma.permission.findMany();
  for (const permission of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: superAdminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: superAdminRole.id,
        permissionId: permission.id,
      },
    });
  }

  // Create Super Admin User
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@hrmscrm.com' },
    update: {
      isSuperAdmin: true,
      isCompanyAdmin: false,
    },
    create: {
      email: 'admin@hrmscrm.com',
      password: hashedPassword,
      firstName: 'Super',
      lastName: 'Admin',
      isEmailVerified: true,
      isActive: true,
      isSuperAdmin: true,
      isCompanyAdmin: false,
      companyId: superAdminCompany.id,
      roleId: superAdminRole.id,
    },
  });

  // Update company user count
  await prisma.company.update({
    where: { id: superAdminCompany.id },
    data: { currentUserCount: 1 },
  });

  console.log('Database seeded successfully!');
  console.log('Super Admin Credentials:');
  console.log('Email: admin@hrmscrm.com');
  console.log('Password: admin123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

