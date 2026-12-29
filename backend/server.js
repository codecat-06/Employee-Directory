const express = require("express");
const pool = require("./db");
const { sendEmail, registrationEmail } = require("./mailer");

const app = express();
app.use(express.json());
const port = 5000;

app.get("/api/departments", async (req, res) => {
  try {
    const [departments] = await pool.query(`
      SELECT Dept_ID, Dept_Name, Dept_Code
      FROM Departments
      ORDER BY Dept_Name
    `);

    res.json(departments);
  } catch (error) {
    console.error("Department query failed:", error.code, error.message);
    res.status(500).json({ error: "Could not load departments." });
  }
});

app.get("/api/departments/:deptId/roles", async (req, res) => {
  const deptId = Number(req.params.deptId);

  if (!Number.isInteger(deptId) || deptId < 1) {
    return res.status(400).json({ error: "Enter a valid department ID." });
  }

  try {
    const [roles] = await pool.execute(
      `SELECT Role_ID, Role_Name
       FROM Roles
       WHERE Dept_ID = ?
       ORDER BY Role_Name`,
      [deptId]
    );

    res.json(roles);
  } catch (error) {
    console.error("Role query failed:", error.code, error.message);
    res.status(500).json({ error: "Could not load roles." });
  }
});

app.post("/api/employees", async (req, res) => {
  const body = req.body ?? {};
  const clean = (value) => (typeof value === "string" ? value.trim() : "");

  const name = clean(body.name);
  const phone = clean(body.phone);
  const email = clean(body.email).toLowerCase();
  const address = clean(body.address) || null;
  const departmentId = body.departmentId;
  const roleId = body.roleId;

  if (!name || name.length > 100) {
    return res.status(400).json({ error: "Enter a name of up to 100 characters." });
  }

  if (!/^\d{10}$/.test(phone)) {
    return res.status(400).json({ error: "Enter a 10-digit phone number." });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ error: "Enter a valid email address." });
  }

  if (address && address.length > 255) {
    return res.status(400).json({ error: "Keep the address within 255 characters." });
  }

  if (
    !Number.isInteger(departmentId) || departmentId < 1 ||
    !Number.isInteger(roleId) || roleId < 1
  ) {
    return res.status(400).json({ error: "Select a department and a role." });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [roles] = await connection.execute(
      `SELECT Role_ID
       FROM Roles
       WHERE Role_ID = ? AND Dept_ID = ?
       FOR UPDATE`,
      [roleId, departmentId]
    );

    if (roles.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        error: "Choose a role that belongs to the selected department.",
      });
    }

    await connection.execute(
      `INSERT INTO Employees (Emp_Name, Role_ID, Phone, Email, Address)
       VALUES (?, ?, ?, ?, ?)`,
      [name, roleId, phone, email, address]
    );

    // The trigger creates a text ID. Read it back using the unique email.
    const [employees] = await connection.execute(
      `SELECT Emp_ID FROM Employees WHERE Email = ?`,
      [email]
    );

    const employeeId = employees[0].Emp_ID;
    await connection.commit();

    // Registration is saved. Now send the confirmation email.
 
    const [names] = await connection.execute(
      `SELECT r.Role_Name, d.Dept_Name
       FROM Roles AS r JOIN Departments AS d ON d.Dept_ID = r.Dept_ID
       WHERE r.Role_ID = ?`,
      [roleId]
    ).catch(() => [[]]);
    const emailStatus = await sendEmail(registrationEmail({
      id: employeeId, name, email, phone,
      role: names[0]?.Role_Name ?? "", department: names[0]?.Dept_Name ?? "",
    }));

    return res.status(201).json({ employeeId, emailStatus });
  } catch (error) {
    if (connection) await connection.rollback();

    if (error.code === "ER_DUP_ENTRY") {
      if (/email/i.test(error.message)) {
        return res.status(409).json({ error: "This email is already registered." });
      }
      if (/phone/i.test(error.message)) {
        return res.status(409).json({ error: "This phone number is already registered." });
      }
      return res.status(409).json({ error: "An employee with these details already exists." });
    }

    if (error.code === "ER_DATA_TOO_LONG") {
      return res.status(400).json({
        error: "One of the values exceeds the length allowed by your database.",
      });
    }

    console.error("Employee registration failed:", error.code, error.message);
    return res.status(500).json({ error: "Could not save the employee. Please try again." });
  } finally {
    connection?.release();
  }
});


app.use("/api/employees", require("./employee-directory"));

app.listen(port, "127.0.0.1", () => {
  console.log(`Open http://127.0.0.1:${port}/api/departments`);
});
