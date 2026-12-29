-- Run this ONCE on your EXISTING database (the one your app already uses).
-- It adds profile photos and roles for Sales and Operations.
-- It does not change or delete any existing employee.

CREATE TABLE IF NOT EXISTS Employee_Photos (
    Emp_ID VARCHAR(20) PRIMARY KEY,
    Photo MEDIUMBLOB NOT NULL,
    Mime_Type VARCHAR(30) NOT NULL,
    Updated_At DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    CONSTRAINT foreign_key_photos_employees
        FOREIGN KEY (Emp_ID) REFERENCES Employees (Emp_ID)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- Sales (5) and Operations (6) had no roles, so nobody could register into them.
INSERT IGNORE INTO Roles (Role_ID, Role_Name, Dept_ID)
VALUES
    (110, 'Sales Executive',    5),
    (111, 'Operations Manager', 6);
