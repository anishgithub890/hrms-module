#!/usr/bin/env python3
"""
Generate MySQL schema from Prisma schema.prisma file
"""

import re
import hashlib
from typing import Dict, List, Tuple, Optional

# Read the Prisma schema
with open('prisma/schema.prisma', 'r') as f:
    schema_content = f.read()

# Type mappings from Prisma to MySQL
TYPE_MAPPINGS = {
    'String': 'VARCHAR(191)',
    'Int': 'INT',
    'Boolean': 'BOOLEAN',
    'DateTime': 'DATETIME(3)',
    'Decimal': 'DECIMAL(10, 2)',
    'Json': 'JSON',
    'Bytes': 'BLOB',
}

def get_mysql_type(prisma_type: str, attrs: str) -> str:
    """Convert Prisma type to MySQL type"""
    # Check for @db.VarChar
    var_char_match = re.search(r'@db\.VarChar\((\d+)\)', attrs)
    if var_char_match:
        return f'VARCHAR({var_char_match.group(1)})'
    
    # Check for @db.Text
    if '@db.Text' in attrs:
        return 'TEXT'
    
    # Check for @db.Date
    if '@db.Date' in attrs:
        return 'DATE'
    
    # Check for @db.Decimal
    decimal_match = re.search(r'@db\.Decimal\((\d+),\s*(\d+)\)', attrs)
    if decimal_match:
        return f'DECIMAL({decimal_match.group(1)}, {decimal_match.group(2)})'
    
    # Default mappings
    return TYPE_MAPPINGS.get(prisma_type, 'VARCHAR(191)')

# Parse models
models = {}
current_model = None
current_fields = []
current_indexes = []
current_map = None
current_unique = []
in_model = False

for line in schema_content.split('\n'):
    stripped = line.strip()
    
    # Skip comments and empty lines
    if not stripped or stripped.startswith('//'):
        continue
    
    # Model definition
    if stripped.startswith('model '):
        if current_model:
            models[current_model] = {
                'fields': current_fields,
                'indexes': current_indexes,
                'map': current_map or current_model.lower() + 's',
                'unique': current_unique
            }
        model_name = stripped.replace('model ', '').replace(' {', '').strip()
        current_model = model_name
        current_fields = []
        current_indexes = []
        current_map = None
        current_unique = []
        in_model = True
        continue
    
    if not in_model:
        continue
    
    # End of model
    if stripped == '}':
        in_model = False
        continue
    
    # @@map directive
    if stripped.startswith('@@map'):
        match = re.search(r'@@map\("([^"]+)"\)', stripped)
        if match:
            current_map = match.group(1)
        continue
    
    # @@index directive
    if stripped.startswith('@@index'):
        match = re.search(r'@@index\(\[([^\]]+)\]', stripped)
        if match:
            fields_str = match.group(1)
            fields = []
            for f in fields_str.split(','):
                f = f.strip().replace('"', '').replace("'", '')
                f = re.sub(r'\(length:\s*\d+\)', '', f)
                if f:
                    fields.append(f)
            if fields:
                current_indexes.append(fields)
        continue
    
    # @@unique directive
    if stripped.startswith('@@unique'):
        match = re.search(r'@@unique\(\[([^\]]+)\]', stripped)
        if match:
            fields = [f.strip().replace('"', '').replace("'", '') for f in match.group(1).split(',')]
            if fields:
                current_unique.append(fields)
        continue
    
    # Field definition
    if ' ' in stripped and not stripped.startswith('@@'):
        parts = stripped.split()
        if len(parts) >= 2:
            field_name = parts[0]
            field_type = parts[1]
            field_attrs = ' '.join(parts[2:]) if len(parts) > 2 else ''
            
            # Skip relation fields
            if field_type in models or field_type.endswith('[]') or '@relation' in field_attrs:
                continue
            
            current_fields.append({
                'name': field_name,
                'type': field_type,
                'attrs': field_attrs
            })

# Add last model
if current_model:
    models[current_model] = {
        'fields': current_fields,
        'indexes': current_indexes,
        'map': current_map or current_model.lower() + 's',
        'unique': current_unique
    }

# Parse relations for foreign keys
relations = {}
for model_name, model_data in models.items():
    relations[model_name] = []

# Re-parse for relations
current_model = None
in_model = False

for line in schema_content.split('\n'):
    stripped = line.strip()
    
    if not stripped or stripped.startswith('//'):
        continue
    
    if stripped.startswith('model '):
        model_name = stripped.replace('model ', '').replace(' {', '').strip()
        current_model = model_name
        in_model = True
        continue
    
    if not in_model:
        continue
    
    if stripped == '}':
        in_model = False
        continue
    
    # Parse relation fields
    if '@relation' in stripped and 'fields:' in stripped:
        # Extract field name, relation model, and fields
        field_match = re.search(r'(\w+)\s+(\w+)(?:\?)?\s+@relation', stripped)
        if field_match:
            field_name = field_match.group(1)
            relation_model = field_match.group(2)
            
            # Extract fields and references
            fields_match = re.search(r'fields:\s*\[([^\]]+)\]', stripped)
            references_match = re.search(r'references:\s*\[([^\]]+)\]', stripped)
            
            if fields_match and references_match:
                field_ref = fields_match.group(1).strip()
                ref_field = references_match.group(1).strip()
                
                if current_model and relation_model in models:
                    relations[current_model].append({
                        'field': field_ref,
                        'ref_model': relation_model,
                        'ref_field': ref_field,
                        'on_delete': 'CASCADE' if 'onDelete: Cascade' in stripped else 'SET NULL' if 'onDelete: SetNull' in stripped else 'RESTRICT'
                    })

# Generate MySQL schema
output = []
output.append("-- =============================================================================")
output.append("-- MySQL Schema Generated from Prisma schema.prisma")
output.append("-- =============================================================================")
output.append("-- This script creates all tables, indexes, and foreign key constraints")
output.append("-- It uses transactions and savepoints for safe execution")
output.append("-- =============================================================================")
output.append("")
output.append("-- ERROR RECOVERY INSTRUCTIONS")
output.append("-- =============================================================================")
output.append("-- If an error occurs during execution:")
output.append("-- 1. Check the error message to identify the problematic statement")
output.append("-- 2. Use: ROLLBACK TO SAVEPOINT <savepoint_name>; to rollback to a specific point")
output.append("-- 3. Fix the issue and continue from that savepoint")
output.append("-- 4. Or use: ROLLBACK; to rollback the entire transaction")
output.append("-- =============================================================================")
output.append("")
output.append("START TRANSACTION;")
output.append("")
output.append("SET @dbname = DATABASE();")
output.append("")
output.append("-- Create database if not exists")
output.append("CREATE DATABASE IF NOT EXISTS `hrms_module` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
output.append("USE `hrms_module`;")
output.append("")
output.append("SAVEPOINT sp_database_created;")
output.append("")

# Generate CREATE TABLE statements
table_order = [
    # Core tables first
    'Company', 'User', 'Session', 'Role', 'Permission', 'RolePermission', 'UserPermission', 'CompanyAdminPermission',
    # CRM Core
    'Lead', 'LeadDelegation', 'LeadFollowup', 'Contact', 'Account', 'Deal', 'Activity',
    # CRM Enhancements
    'Tag', 'LeadTag', 'ContactTag', 'AccountTag', 'DealTag', 'Attachment', 'Note', 'EmailTemplate', 'Product', 'DealProduct',
    # Advanced CRM
    'Campaign', 'CampaignMember', 'SalesForecast', 'SalesForecastItem', 'SalesForecastAdjustment',
    'Territory', 'TerritoryAssignment', 'Partner', 'PartnerProgram', 'PartnerReferral',
    'Contract', 'ContractLineItem', 'ContractRenewal', 'ContractAmendment',
    'Quote', 'QuoteLineItem', 'QuoteVersion',
    'Opportunity', 'OpportunityProduct', 'OpportunityCompetitor',
    'SalesOrder', 'SalesOrderLineItem', 'Shipment', 'ShipmentItem',
    'Case', 'CaseComment',
    'LeadScoringRule', 'LeadRoutingRule',
    'AccountRelationship', 'ContactRelationship',
    'PriceBook', 'PriceBookEntry', 'PriceBookAssignment',
    'SalesProcess', 'SalesProcessStage',
    'CrmReport', 'CrmDashboard', 'CrmDashboardWidget',
    'SocialProfile', 'SocialInteraction',
    # HRMS Core
    'Employee', 'Department', 'Designation', 'Attendance', 'LeaveRequest', 'LeaveConfiguration', 'LeaveType',
    'Payroll', 'PayrollTransaction', 'CurrencyExchangeRate', 'Currency', 'PayrollConfiguration', 'PayrollTemplate',
    'Invoice', 'Payment',
    'KanbanBoard', 'KanbanColumn', 'KanbanCard',
    'Dashboard', 'DashboardWidget',
    'ActivitySource', 'Status',
    'CustomField', 'LeadCustomField', 'ContactCustomField', 'AccountCustomField', 'DealCustomField', 'EmployeeCustomField',
    'ImportLog', 'ExportLog', 'EditLog',
    'Notification', 'ApiKey',
    # Advanced HRMS - Recruitment
    'JobRequisition', 'JobPosting', 'Candidate', 'Application', 'Interview', 'InterviewFeedback', 'Offer',
    # Advanced HRMS - Onboarding/Offboarding
    'OnboardingPlan', 'OnboardingTask', 'OnboardingInstance', 'OnboardingTaskInstance', 'OnboardingDocument',
    'OffboardingPlan', 'OffboardingTask', 'OffboardingInstance', 'OffboardingTaskInstance',
    # Advanced HRMS - Performance & Goals
    'PerformanceCycle', 'PerformanceReview', 'Competency', 'PerformanceReviewCompetency',
    'Goal', 'GoalUpdate', 'GoalCheckIn',
    # Advanced HRMS - Learning
    'Course', 'CourseModule', 'Enrollment', 'ModuleProgress', 'Quiz', 'QuizQuestion', 'QuizAttempt', 'QuizAnswer', 'Certificate',
    # Advanced HRMS - Succession & Development
    'SuccessionPlan', 'SuccessionCandidate', 'DevelopmentPlan', 'DevelopmentActivity', 'DevelopmentMilestone',
    'Mentorship', 'MentorshipSession',
    # Advanced HRMS - Compensation
    'CompensationPlan', 'CompensationComponent', 'CompensationAllocation', 'StockOption', 'TotalRewardsStatement',
    # Advanced HRMS - Time & Attendance
    'Shift', 'Roster', 'RosterShift', 'TimeTracking',
    # Advanced HRMS - Organizational
    'Position', 'JobProfile', 'CostCenter', 'OrganizationalUnit',
    # Advanced HRMS - Workforce Planning
    'WorkforcePlan', 'WorkforcePlanPosition', 'WorkforceBudget',
    # Advanced HRMS - People Analytics
    'PeopleAnalyticsReport', 'PeopleAnalyticsDashboard', 'PeopleAnalyticsWidget',
    # Advanced HRMS - Journey Management
    'EmployeeJourney', 'EmployeeJourneyStep', 'EmployeeJourneyInstance', 'EmployeeJourneyStepInstance',
    # Advanced HRMS - Service Center
    'ServiceRequest', 'ServiceRequestComment', 'ServiceRequestHistory', 'KnowledgeBase',
    # Advanced HRMS - Travel
    'TravelRequest', 'TravelExpense', 'TravelAdvance',
    # Advanced HRMS - Contingent Workforce
    'ContingentWorker', 'ContingentTimesheet', 'ContingentTimesheetEntry', 'ContingentPayment',
]

# Add any missing models
for model_name in models.keys():
    if model_name not in table_order:
        table_order.append(model_name)

output.append("-- =============================================================================")
output.append("-- CREATE TABLES")
output.append("-- =============================================================================")
output.append("")

for model_name in table_order:
    if model_name not in models:
        continue
    
    model_data = models[model_name]
    table_name = model_data['map']
    
    output.append(f"-- {model_name}")
    output.append(f"CREATE TABLE IF NOT EXISTS `{table_name}` (")
    
    # Primary key and fields
    field_defs = []
    for field in model_data['fields']:
        field_name = field['name']
        # Remove ? from type for parsing
        base_type = field['type'].rstrip('?')
        field_type = get_mysql_type(base_type, field['attrs'])
        
        # Check for @id
        is_id = '@id' in field['attrs']
        is_unique = '@unique' in field['attrs']
        # Field is optional if type ends with ? (nullable)
        is_optional = field['type'].endswith('?')
        
        # Get default value
        default_val = None
        if '@default' in field['attrs']:
            # Handle @default(now()) and @default(cuid())
            if '@default(now())' in field['attrs']:
                default_val = 'CURRENT_TIMESTAMP(3)'
            elif '@default(cuid())' in field['attrs']:
                default_val = None  # Will be handled by application
            else:
                # Try to extract other default values
                default_match = re.search(r'@default\(([^)]+)\)', field['attrs'])
                if default_match:
                    default_val = default_match.group(1).strip()
                    if default_val in ['true', 'false']:
                        default_val = '1' if default_val == 'true' else '0'
                    elif default_val.isdigit() or (default_val.startswith('-') and default_val[1:].isdigit()):
                        default_val = default_val
                    elif default_val.startswith('"') and default_val.endswith('"'):
                        # String literal
                        default_val = f"'{default_val[1:-1]}'"
                    elif default_val.startswith("'") and default_val.endswith("'"):
                        # Already quoted
                        default_val = default_val
                    else:
                        # Try to parse as number
                        try:
                            float(default_val)
                            default_val = default_val
                        except ValueError:
                            # Treat as string
                            default_val = f"'{default_val}'"
        
        field_def = f"  `{field_name}` {field_type}"
        
        if is_id:
            field_def += " PRIMARY KEY"
        elif not is_optional:
            field_def += " NOT NULL"
        
        if default_val:
            field_def += f" DEFAULT {default_val}"
        elif field['type'] == 'DateTime' and '@updatedAt' in field['attrs']:
            field_def += " DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)"
        elif field['type'] == 'DateTime' and '@default(now())' in field['attrs']:
            field_def += " DEFAULT CURRENT_TIMESTAMP(3)"
        
        if is_unique and not is_id:
            field_def += " UNIQUE"
        
        field_defs.append(field_def)
    
    # Add sKey field to api_keys table if it's ApiKey model
    if model_name == 'ApiKey':
        # Check if sKey already exists in fields
        has_skey = any(f['name'] == 'sKey' for f in model_data['fields'])
        if not has_skey:
            field_defs.append("  `sKey` VARCHAR(500) NULL")
    
    output.append(',\n'.join(field_defs))
    output.append(") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;")
    output.append("")

output.append("SAVEPOINT sp_all_tables_created;")
output.append("")

# Function to generate short index names (MySQL limit: 64 characters)
def generate_index_name(table_name, fields, suffix='idx'):
    """Generate a short index name within MySQL's 64-character limit"""
    # Abbreviate common field name patterns
    abbrev_map = {
        'accountId': 'accId',
        'relatedAccountId': 'relAccId',
        'contactId': 'contId',
        'relatedContactId': 'relContId',
        'companyId': 'compId',
        'userId': 'usrId',
        'employeeId': 'empId',
        'relationshipType': 'relType',
        'createdById': 'crBy',
        'updatedAt': 'updAt',
        'createdAt': 'crAt',
    }
    
    # Abbreviate field names
    abbrev_fields = [abbrev_map.get(f, f[:8]) for f in fields]
    
    # Build name: table_abbrev_fields_suffix
    base_name = f"{table_name}_{'_'.join(abbrev_fields)}_{suffix}"
    
    # If still too long, use hash
    if len(base_name) > 64:
        # Use first 30 chars of table + hash of fields + suffix
        fields_hash = hashlib.md5('_'.join(fields).encode()).hexdigest()[:8]
        base_name = f"{table_name[:30]}_{fields_hash}_{suffix}"
        if len(base_name) > 64:
            base_name = base_name[:64]
    
    return base_name

# Generate indexes
output.append("-- =============================================================================")
output.append("-- CREATE INDEXES")
output.append("-- =============================================================================")
output.append("")

for model_name in table_order:
    if model_name not in models:
        continue
    
    model_data = models[model_name]
    table_name = model_data['map']
    
    # Generate indexes from @@index
    for idx_fields in model_data['indexes']:
        idx_name = generate_index_name(table_name, idx_fields, 'idx')
        fields_str = ', '.join([f"`{f}`" for f in idx_fields])
        output.append(f"CREATE INDEX IF NOT EXISTS `{idx_name}` ON `{table_name}` ({fields_str});")
    
    # Generate unique indexes from @@unique
    for unique_fields in model_data['unique']:
        idx_name = generate_index_name(table_name, unique_fields, 'uniq')
        fields_str = ', '.join([f"`{f}`" for f in unique_fields])
        output.append(f"CREATE UNIQUE INDEX IF NOT EXISTS `{idx_name}` ON `{table_name}` ({fields_str});")

output.append("")
output.append("SAVEPOINT sp_indexes_created;")
output.append("")

# Generate foreign keys
output.append("-- =============================================================================")
output.append("-- CREATE FOREIGN KEY CONSTRAINTS")
output.append("-- =============================================================================")
output.append("")

# Re-parse for all relations
all_relations = {}
current_model = None
in_model = False

for line in schema_content.split('\n'):
    stripped = line.strip()
    
    if not stripped or stripped.startswith('//'):
        continue
    
    if stripped.startswith('model '):
        model_name = stripped.replace('model ', '').replace(' {', '').strip()
        current_model = model_name
        in_model = True
        if current_model not in all_relations:
            all_relations[current_model] = []
        continue
    
    if not in_model:
        continue
    
    if stripped == '}':
        in_model = False
        continue
    
    # Parse relation fields with @relation
    if '@relation' in stripped and 'fields:' in stripped:
        # Get the field name from the line
        field_parts = stripped.split()
        if len(field_parts) >= 2:
            field_name = field_parts[0]
            
            # Extract relation details
            fields_match = re.search(r'fields:\s*\[([^\]]+)\]', stripped)
            references_match = re.search(r'references:\s*\[([^\]]+)\]', stripped)
            relation_match = re.search(r'@relation\([^)]*\)', stripped)
            
            if fields_match and references_match and current_model:
                field_ref = fields_match.group(1).strip()
                ref_field = references_match.group(1).strip()
                
                # Find the related model
                relation_model = None
                for model in models.keys():
                    if model != current_model:
                        # Check if this field references this model
                        model_lower = model.lower()
                        if f"{model_lower}Id" in field_ref or field_name.lower().startswith(model_lower.lower()):
                            relation_model = model
                            break
                
                # Also check the field type
                if not relation_model and len(field_parts) > 1:
                    potential_model = field_parts[1].replace('?', '').replace('[]', '')
                    if potential_model in models:
                        relation_model = potential_model
                
                if relation_model and relation_model in models:
                    on_delete = 'CASCADE'
                    if 'onDelete: SetNull' in stripped:
                        on_delete = 'SET NULL'
                    elif 'onDelete: Restrict' in stripped:
                        on_delete = 'RESTRICT'
                    
                    all_relations[current_model].append({
                        'field': field_ref,
                        'ref_model': relation_model,
                        'ref_field': ref_field,
                        'on_delete': on_delete
                    })

# Generate foreign key constraints with existence checks
for model_name in table_order:
    if model_name not in models or model_name not in all_relations:
        continue
    
    model_data = models[model_name]
    table_name = model_data['map']
    
    for rel in all_relations[model_name]:
        ref_table = models[rel['ref_model']]['map']
        constraint_name = f"{table_name}_{rel['field']}_fkey"
        
        output.append(f"-- Foreign key: {table_name}.{rel['field']} -> {ref_table}.{rel['ref_field']}")
        output.append(f"SET @tablename = '{table_name}';")
        output.append(f"SET @constraintname = '{constraint_name}';")
        output.append("SET @preparedStatement = (SELECT IF(")
        output.append("  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS")
        output.append("   WHERE TABLE_SCHEMA = @dbname")
        output.append("   AND TABLE_NAME = @tablename")
        output.append("   AND CONSTRAINT_NAME = @constraintname) > 0,")
        output.append(f"  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),")
        output.append("  'SELECT 1;'")
        output.append("));")
        output.append("PREPARE stmt FROM @preparedStatement;")
        output.append("EXECUTE stmt;")
        output.append("DEALLOCATE PREPARE stmt;")
        output.append("")
        output.append(f"ALTER TABLE `{table_name}` ADD CONSTRAINT `{constraint_name}` FOREIGN KEY (`{rel['field']}`) REFERENCES `{ref_table}`(`{rel['ref_field']}`) ON DELETE {rel['on_delete']} ON UPDATE CASCADE;")
        output.append("")

output.append("SAVEPOINT sp_foreign_keys_created;")
output.append("")

# Add migration for sKey field in api_keys if needed
output.append("-- =============================================================================")
output.append("-- MIGRATIONS")
output.append("-- =============================================================================")
output.append("")
output.append("-- Add sKey field to api_keys table if it doesn't exist")
output.append("SET @preparedStatement = (SELECT IF(")
output.append("  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS")
output.append("   WHERE TABLE_SCHEMA = @dbname")
output.append("   AND TABLE_NAME = 'api_keys'")
output.append("   AND COLUMN_NAME = 'sKey') = 0,")
output.append("  'ALTER TABLE `api_keys` ADD COLUMN `sKey` VARCHAR(500) NULL;',")
output.append("  'SELECT 1;'")
output.append("));")
output.append("PREPARE stmt FROM @preparedStatement;")
output.append("EXECUTE stmt;")
output.append("DEALLOCATE PREPARE stmt;")
output.append("")

output.append("SAVEPOINT sp_migrations_complete;")
output.append("")
output.append("-- =============================================================================")
output.append("-- COMMIT TRANSACTION")
output.append("-- =============================================================================")
output.append("COMMIT;")
output.append("")
output.append("-- Schema creation completed successfully!")

# Write to file
with open('prisma/mysql-schema.sql', 'w') as f:
    f.write('\n'.join(output))

print(f"✅ Generated mysql-schema.sql with {len(table_order)} tables!")
print(f"✅ File written to: prisma/mysql-schema.sql")

