import { pool } from "../db.js";

// Create Link
export const createLink = async (req, res) => {
  try {
    const { url, code } = req.body;

    if (!url || !code)
      return res.status(400).json({ error: "URL and code required" });

    // Validate URL
    try {
      new URL(url);
    } catch {
      return res.status(400).json({ error: "Invalid URL" });
    }

    // Check if code exists → 409
    const existing = await pool.query(
      "SELECT code FROM links WHERE code=$1",
      [code]
    );

    if (existing.rowCount > 0)
      return res.status(409).json({ error: "Code already exists" });

    await pool.query(
      "INSERT INTO links (code, url) VALUES ($1,$2)",
      [code, url]
    );

    res.json({ ok: true, code, url });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get all links
export const getLinks = async (_, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM links ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
};

// Get stats for one code
export const getStats = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM links WHERE code=$1",
      [req.params.code]
    );

    if (result.rowCount === 0)
      return res.status(404).json({ error: "Not found" });

    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
};

// Delete a link
export const deleteLink = async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM links WHERE code=$1",
      [req.params.code]
    );

    if (result.rowCount === 0)
      return res.status(404).json({ error: "Not found" });

    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
};

// Redirect behaviour
export const redirect = async (req, res) => {
  try {
    const code = req.params.code;

    const result = await pool.query(
      "SELECT * FROM links WHERE code=$1",
      [code]
    );

    if (result.rowCount === 0)
      return res.status(404).send("Not found");

    const link = result.rows[0];

    // Increase click count
    await pool.query(
      "UPDATE links SET total_clicks = total_clicks + 1, last_clicked=NOW() WHERE code=$1",
      [code]
    );

    res.redirect(302, link.url);

  } catch {
    res.status(500).send("Server error");
  }
};
