import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import prisma from '../config/database';
import { EntityType } from '../types';

export class ImportExportService {
  async importData(
    filePath: string,
    entityType: EntityType,
    companyId: string,
    userId: string
  ) {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    const importLog = await prisma.importLog.create({
      data: {
        entityType,
        fileName: path.basename(filePath),
        totalRows: data.length,
        successRows: 0,
        failedRows: 0,
        status: 'processing',
        companyId,
        userId,
        errors: [],
      },
    });

    const errors: any[] = [];
    let successCount = 0;
    let failCount = 0;

    try {
      for (let i = 0; i < data.length; i++) {
        const row = data[i] as any;
        try {
          switch (entityType) {
            case EntityType.LEAD:
              await this.importLead(row, companyId, userId);
              successCount++;
              break;
            case EntityType.CONTACT:
              await this.importContact(row, companyId, userId);
              successCount++;
              break;
            case EntityType.EMPLOYEE:
              await this.importEmployee(row, companyId);
              successCount++;
              break;
            default:
              throw new Error(`Unsupported entity type: ${entityType}`);
          }
        } catch (error: any) {
          failCount++;
          errors.push({
            row: i + 2, // +2 because Excel rows start at 1 and we have header
            error: error.message,
            data: row,
          });
        }
      }

      await prisma.importLog.update({
        where: { id: importLog.id },
        data: {
          successRows: successCount,
          failedRows: failCount,
          status: failCount === 0 ? 'completed' : 'completed',
          errors: errors.length > 0 ? errors : undefined,
        },
      });
    } catch (error: any) {
      await prisma.importLog.update({
        where: { id: importLog.id },
        data: {
          status: 'failed',
          errors: [{ error: error.message }],
        },
      });
      throw error;
    }

    return {
      totalRows: importLog.totalRows,
      successRows: successCount,
      failedRows: failCount,
      errors: errors,
      importLogId: importLog.id,
    };
  }

  private async importLead(row: any, companyId: string, userId: string) {
    if (!row.email || !row.firstName || !row.lastName) {
      throw new Error('Missing required fields: email, firstName, lastName');
    }

    await prisma.lead.create({
      data: {
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
        phone: row.phone || null,
        company: row.company || null,
        jobTitle: row.jobTitle || null,
        source: row.source || null,
        status: row.status || 'new',
        value: row.value ? parseFloat(row.value) : 0,
        companyId,
        createdById: userId,
      },
    });
  }

  private async importContact(row: any, companyId: string, userId: string) {
    if (!row.email || !row.firstName || !row.lastName) {
      throw new Error('Missing required fields: email, firstName, lastName');
    }

    await prisma.contact.create({
      data: {
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
        phone: row.phone || null,
        company: row.company || null,
        companyId,
        createdById: userId,
      },
    });
  }

  private async importEmployee(row: any, companyId: string) {
    if (!row.employeeId || !row.firstName || !row.lastName || !row.email || !row.joiningDate) {
      throw new Error('Missing required fields: employeeId, firstName, lastName, email, joiningDate');
    }

    await prisma.employee.create({
      data: {
        employeeId: row.employeeId,
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
        phone: row.phone || null,
        joiningDate: new Date(row.joiningDate),
        companyId,
        status: row.status || 'active',
      },
    });
  }

  async exportData(
    entityType: EntityType,
    companyId: string,
    userId: string,
    filters: any = {},
    format: 'xlsx' | 'csv' = 'xlsx'
  ) {
    const exportLog = await prisma.exportLog.create({
      data: {
        entityType,
        fileName: `${entityType}_export_${Date.now()}.${format}`,
        filters,
        format,
        status: 'processing',
        companyId,
        userId,
      },
    });

    try {
      let data: any[] = [];

      switch (entityType) {
        case EntityType.LEAD:
          data = await this.exportLeads(companyId, filters);
          break;
        case EntityType.CONTACT:
          data = await this.exportContacts(companyId, filters);
          break;
        case EntityType.EMPLOYEE:
          data = await this.exportEmployees(companyId, filters);
          break;
        default:
          throw new Error(`Unsupported entity type: ${entityType}`);
      }

      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

      const uploadsDir = path.join(process.cwd(), 'uploads', 'exports');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const filePath = path.join(uploadsDir, exportLog.fileName);
      XLSX.writeFile(workbook, filePath);

      await prisma.exportLog.update({
        where: { id: exportLog.id },
        data: {
          status: 'completed',
          filePath,
        },
      });

      return { ...exportLog, filePath };
    } catch (error: any) {
      await prisma.exportLog.update({
        where: { id: exportLog.id },
        data: {
          status: 'failed',
        },
      });
      throw error;
    }
  }

  private async exportLeads(companyId: string, filters: any) {
    const leads = await prisma.lead.findMany({
      where: { companyId, ...filters },
      select: {
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        company: true,
        jobTitle: true,
        source: true,
        status: true,
        value: true,
        createdAt: true,
      },
    });

    return leads.map((lead: any) => ({
      ...lead,
      value: lead.value?.toString(),
      createdAt: lead.createdAt.toISOString(),
    }));
  }

  private async exportContacts(companyId: string, filters: any) {
    const contacts = await prisma.contact.findMany({
      where: { companyId, ...filters },
      select: {
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        company: true,
        jobTitle: true,
        createdAt: true,
      },
    });

    return contacts.map((contact: any) => ({
      ...contact,
      createdAt: contact.createdAt.toISOString(),
    }));
  }

  private async exportEmployees(companyId: string, filters: any) {
    const employees = await prisma.employee.findMany({
      where: { companyId, ...filters },
      select: {
        employeeId: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        joiningDate: true,
        status: true,
        createdAt: true,
      },
    });

    return employees.map((employee: any) => ({
      ...employee,
      joiningDate: employee.joiningDate.toISOString(),
      createdAt: employee.createdAt.toISOString(),
    }));
  }

  async getImportLogs(companyId: string) {
    const logs = await prisma.importLog.findMany({
      where: { companyId },
      orderBy: { createdAt: 'desc' },
      take: 50, // Limit to last 50 imports
    });

    return logs.map((log) => ({
      id: log.id,
      entityType: log.entityType,
      fileName: log.fileName,
      totalRows: log.totalRows,
      successRows: log.successRows,
      failedRows: log.failedRows,
      status: log.status,
      errors: log.errors,
      createdAt: log.createdAt.toISOString(),
    }));
  }
}

