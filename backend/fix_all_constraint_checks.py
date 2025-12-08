#!/usr/bin/env python3
"""
Script to automatically add missing constraint existence checks
for all foreign key constraints in mysql-schema.sql
"""

import re

def fix_mysql_schema():
    with open('prisma/mysql-schema.sql', 'r') as f:
        content = f.read()
    
    # Split content into lines for easier processing
    lines = content.split('\n')
    
    i = 0
    fixes_applied = 0
    current_table = None
    constraint_checks = set()
    alter_statements = []
    check_blocks = []
    result_lines = []
    in_table_section = False
    
    while i < len(lines):
        line = lines[i]
        
        # Detect start of a new table section
        table_match = re.search(r"SET @tablename = '(\w+)'", line)
        if table_match:
            # Process previous table if any
            if current_table and alter_statements:
                missing_checks = [c for c in alter_statements if c not in constraint_checks]
                if missing_checks:
                    # Insert check blocks before ALTER TABLE statements
                    for constraint_name in missing_checks:
                        check_block = f'''SET @constraintname = '{constraint_name}';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS 
   WHERE TABLE_SCHEMA = @dbname 
   AND TABLE_NAME = @tablename 
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
'''
                        # Find where to insert (before first ALTER TABLE for this constraint)
                        insert_pos = None
                        for j, result_line in enumerate(result_lines):
                            if f'ALTER TABLE `{current_table}` ADD CONSTRAINT `{constraint_name}`' in result_line:
                                insert_pos = j
                                break
                        
                        if insert_pos is not None:
                            result_lines.insert(insert_pos, check_block)
                            fixes_applied += 1
                            print(f"Fixed: {current_table}.{constraint_name}")
            
            # Reset for new table
            current_table = table_match.group(1)
            constraint_checks = set()
            alter_statements = []
            in_table_section = True
        
        # Track constraint checks
        if in_table_section and 'SET @constraintname =' in line:
            match = re.search(r"SET @constraintname = '(\w+_fkey)'", line)
            if match:
                constraint_checks.add(match.group(1))
        
        # Track ALTER TABLE ADD CONSTRAINT statements
        if in_table_section and 'ALTER TABLE' in line and 'ADD CONSTRAINT' in line:
            match = re.search(r'ALTER TABLE `(\w+)` ADD CONSTRAINT `(\w+_fkey)`', line)
            if match and match.group(1) == current_table:
                alter_statements.append(match.group(2))
        
        # Detect end of table section (new comment or new table)
        if line.strip().startswith('--') and ('FOREIGN KEYS' in line.upper() or 
                                               (i + 1 < len(lines) and 'SET @tablename' in lines[i + 1])):
            in_table_section = False
        
        result_lines.append(line)
        i += 1
    
    # Process last table
    if current_table and alter_statements:
        missing_checks = [c for c in alter_statements if c not in constraint_checks]
        if missing_checks:
            for constraint_name in missing_checks:
                check_block = f'''SET @constraintname = '{constraint_name}';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS 
   WHERE TABLE_SCHEMA = @dbname 
   AND TABLE_NAME = @tablename 
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
'''
                insert_pos = None
                for j, result_line in enumerate(result_lines):
                    if f'ALTER TABLE `{current_table}` ADD CONSTRAINT `{constraint_name}`' in result_line:
                        insert_pos = j
                        break
                
                if insert_pos is not None:
                    result_lines.insert(insert_pos, check_block)
                    fixes_applied += 1
                    print(f"Fixed: {current_table}.{constraint_name}")
    
    # Write back
    if fixes_applied > 0:
        with open('prisma/mysql-schema.sql', 'w') as f:
            f.write('\n'.join(result_lines))
        print(f"\n✅ Applied {fixes_applied} fixes to mysql-schema.sql")
    else:
        print("No fixes needed!")

if __name__ == '__main__':
    fix_mysql_schema()

