// helpers/notifyUser.js
const nodemailer = require("nodemailer");
const Notification = require("../models/notification.model");
const path = require("path");
const fs = require("fs");

const BASE_URL = process.env.BASE_URL;

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: false,

  auth: {
    user: process.env.EMAIL_USER.trim(),
    pass: process.env.EMAIL_PASS.trim(),
  },

  tls: {
    rejectUnauthorized: false,
  },
});

transporter.verify((err) => {
  if (err) console.error("SMTP ERROR:", err);
  else console.log("SMTP Connected ✅");
});

/**
 * Notify User
 */
const notifyUser = async (
  userId,
  title,
  message,
  attachmentPath = null
) => {
  try {
    // Save notification
    await Notification.create({
      user_id: userId,
      title,
      message,
    });

    // Get user
    const db = require("../config/db");

    const [rows] = await db.execute(
      `SELECT name,email 
       FROM users 
       WHERE id=? AND is_active=1`,
      [userId]
    );

    if (!rows[0]?.email) return;

    const user = rows[0];

    const attachments = [];
    let attachmentHtml = "";

    // Attachment handling
    if (attachmentPath) {
      const fullPath = path.join(
        __dirname,
        "../uploads",
        attachmentPath
      );

      if (fs.existsSync(fullPath)) {
        attachments.push({
          filename: path.basename(fullPath),
          path: fullPath,
        });

        
      }
    }

    // Professional HTML Template
    const htmlTemplate = `
      <div style="
        margin:0;
        padding:0;
        background:#f4f7fb;
        font-family:Arial,sans-serif;
      ">

        <table 
          width="100%" 
          cellpadding="0" 
          cellspacing="0"
          style="padding:40px 0;"
        >
          <tr>
            <td align="center">

              <table 
                width="650" 
                cellpadding="0" 
                cellspacing="0"
                style="
                  background:#ffffff;
                  border-radius:16px;
                  overflow:hidden;
                  box-shadow:0 10px 35px rgba(0,0,0,0.08);
                "
              >

                <!-- HEADER -->
                <tr>
                  <td style="
                    background:linear-gradient(135deg,#2563eb,#4f46e5);
                    padding:30px;
                    color:#fff;
                  ">
                    <h1 style="
                      margin:0;
                      font-size:28px;
                      font-weight:700;
                    ">
                      Chemito Project Management
                    </h1>

                    <p style="
                      margin-top:8px;
                      font-size:14px;
                      opacity:0.9;
                    ">
                      Smart Workflow & Task Collaboration
                    </p>
                  </td>
                </tr>

                <!-- BODY -->
                <tr>
                  <td style="padding:35px;">

                    <h2 style="
                      margin-top:0;
                      color:#111827;
                      font-size:22px;
                    ">
                      ${title}
                    </h2>

                    <p style="
                      color:#374151;
                      font-size:15px;
                      line-height:1.8;
                    ">
                      Hello <strong>${user.name || "User"}</strong>,
                    </p>

                    <div style="
                      background:#f9fafb;
                      border-left:4px solid #2563eb;
                      padding:18px;
                      border-radius:10px;
                      margin-top:15px;
                    ">
                      <p style="
                        margin:0;
                        color:#374151;
                        font-size:15px;
                        line-height:1.7;
                      ">
                        ${message}
                      </p>
                    </div>

                    ${attachmentHtml}



                  </td>
                </tr>

                <!-- FOOTER -->
                <tr>
                  <td style="
                    background:#f9fafb;
                    padding:22px;
                    text-align:center;
                    border-top:1px solid #e5e7eb;
                  ">
                    <p style="
                      margin:0;
                      color:#6b7280;
                      font-size:13px;
                    ">
                      © ${new Date().getFullYear()} Chemito Project Management
                    </p>

                    <p style="
                      margin-top:6px;
                      color:#9ca3af;
                      font-size:12px;
                    ">
                      This is an automated notification email.
                    </p>
                  </td>
                </tr>

              </table>

            </td>
          </tr>
        </table>

      </div>
    `;

    // Send mail
    await transporter.sendMail({
      from: `"Chemito Project Management" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: title,
      text: message,
      html: htmlTemplate,
      attachments,
    });

    console.log(`Notification sent to ${user.email}`);
  } catch (err) {
    console.error("NOTIFICATION ERROR:", err);
  }
};

module.exports = notifyUser;