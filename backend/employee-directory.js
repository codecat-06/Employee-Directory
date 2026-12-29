const express = require("express");
const pool = require("./db");
const { sendEmail, deletionEmail } = require("./mailer");

const router = express.Router();
const employeeQuery = `
  SELECT e.*, r.Role_Name, d.Dept_ID, d.Dept_Name, p.Updated_At AS Photo_Updated_At
  FROM Employees AS e
  JOIN Roles AS r ON r.Role_ID = e.Role_ID
  JOIN Departments AS d ON d.Dept_ID = r.Dept_ID
  LEFT JOIN Employee_Photos AS p ON p.Emp_ID = e.Emp_ID`;

function forDisplay(row) {
  const photoTime = row.Photo_Updated_At ? new Date(row.Photo_Updated_At).getTime() : null;
  return {
    id: row.Emp_ID, name: row.Emp_Name, email: row.Email, phone: row.Phone,
    address: row.Address, departmentId: row.Dept_ID, department: row.Dept_Name,
    roleId: row.Role_ID, role: row.Role_Name,
    registeredAt: row.Registered_At ?? row.Registration_At ?? null,
    photoUrl: photoTime === null ? null
      : `/api/employees/${encodeURIComponent(row.Emp_ID)}/photo?v=${photoTime}`,
  };
}

function databaseError(error, res) {
  console.error("Employee directory:", error.code, error.message);
  if (error.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ error: "That email or phone number belongs to another employee." });
  }
  return res.status(500).json({ error: "The database request denied." });
}

router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.execute(employeeQuery + " ORDER BY e.Emp_Name, e.Emp_ID");
    res.set("Cache-Control", "no-store").json(rows.map(forDisplay));
  } catch (error) { databaseError(error, res); }
});

router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.execute(employeeQuery + " WHERE e.Emp_ID = ?", [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: "Employee no longer exists." });
    res.set("Cache-Control", "no-store").json(forDisplay(rows[0]));
  } catch (error) { databaseError(error, res); }
});

router.put("/:id", async (req, res) => {
  const body = req.body ?? {};
  const clean = value => typeof value === "string" ? value.trim() : "";
  const name = clean(body.name);
  const email = clean(body.email).toLowerCase();
  const phone = clean(body.phone);
  const address = clean(body.address) || null;
  if (!name || name.length > 100 || !/^\d{10}$/.test(phone) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
    (address && address.length > 255) ||
    !Number.isSafeInteger(body.roleId) || !Number.isSafeInteger(body.departmentId)) {
    return res.status(400).json({ error: "Check the name, email, 10-digit phone number and work assignment." });
  }
  let db;
  try {
    db = await pool.getConnection();
    await db.beginTransaction();
    const [roles] = await db.execute(
      "SELECT Role_ID FROM Roles WHERE Role_ID = ? AND Dept_ID = ? FOR SHARE",
      [body.roleId, body.departmentId]
    );
    if (!roles.length) {
      await db.rollback();
      return res.status(400).json({ error: "Choose a role from the selected department." });
    }
    const [employees] = await db.execute(
      "SELECT Emp_ID FROM Employees WHERE Emp_ID = ? FOR UPDATE", [req.params.id]
    );
    if (!employees.length) {
      await db.rollback();
      return res.status(404).json({ error: "Employee no longer exists." });
    }
    await db.execute(
      "UPDATE Employees SET Emp_Name=?, Email=?, Phone=?, Address=?, Role_ID=? WHERE Emp_ID=?",
      [name, email, phone, address, body.roleId, req.params.id]
    );
    await db.commit();
    res.json({ employeeId: req.params.id });
  } catch (error) {
    if (db) await db.rollback();
    databaseError(error, res);
  } finally { db?.release(); }
});

// ---------- Profile photos ----------

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

function imageType(bytes) {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  return null;
}

router.get("/:id/photo", async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT Photo, Mime_Type FROM Employee_Photos WHERE Emp_ID = ?", [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: "This employee has no photo." });
    res.set({
      "Content-Type": rows[0].Mime_Type,
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    }).send(rows[0].Photo);
  } catch (error) { databaseError(error, res); }
});

router.put(
  "/:id/photo",
  express.raw({ type: "image/jpeg", limit: MAX_PHOTO_BYTES }),
  async (req, res) => {
    const bytes = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const type = imageType(bytes);
    if (!type) return res.status(400).json({ error: "Upload a JPG or JPEG image." });
    try {
      const [employees] = await pool.execute("SELECT Emp_ID FROM Employees WHERE Emp_ID = ?", [req.params.id]);
      if (!employees.length) return res.status(404).json({ error: "Employee no longer exists." });
      await pool.execute(
        `INSERT INTO Employee_Photos (Emp_ID, Photo, Mime_Type) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE Photo = VALUES(Photo), Mime_Type = VALUES(Mime_Type), Updated_At = CURRENT_TIMESTAMP(3)`,
        [req.params.id, bytes, type]
      );
      res.json({ message: "Photo saved." });
    } catch (error) {
      if (error.code === "ER_NO_REFERENCED_ROW_2") return res.status(404).json({ error: "Employee no longer exists." });
      databaseError(error, res);
    }
  }
);

router.delete("/:id/photo", async (req, res) => {
  try {
    await pool.execute("DELETE FROM Employee_Photos WHERE Emp_ID = ?", [req.params.id]);
    res.json({ message: "Photo removed." });
  } catch (error) { databaseError(error, res); }
});

// ---------- Delete an employee ----------

router.delete("/:id", async (req, res) => {
  let employee;
  try {
    const [rows] = await pool.execute(
      "SELECT Emp_ID, Emp_Name, Email FROM Employees WHERE Emp_ID = ?", [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Employee no longer exists." });
    employee = rows[0];
  } catch (error) { return databaseError(error, res); }

  // Heads-up email first, then the permanent delete.
  const emailStatus = await sendEmail(deletionEmail({
    id: employee.Emp_ID, name: employee.Emp_Name, email: employee.Email,
  }));

  try {
    // The photo row is removed with it (ON DELETE CASCADE).
    const [result] = await pool.execute("DELETE FROM Employees WHERE Emp_ID = ?", [employee.Emp_ID]);
    if (!result.affectedRows) return res.status(404).json({ error: "Employee no longer exists." });
  } catch (error) { return databaseError(error, res); }
  res.json({ message: `${employee.Emp_Name} was permanently deleted. ${emailStatus}` });
});

// Turns "file too large" and other body errors into a JSON message the page can show.
router.use((error, req, res, next) => {
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "The photo must be smaller than 2 MB." });
  }
  if (error.status && error.status < 500) return res.status(error.status).json({ error: "The request could not be read." });
  next(error);
});

module.exports = router;
