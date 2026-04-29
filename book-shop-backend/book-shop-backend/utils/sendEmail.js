const nodemailer = require("nodemailer");


const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "vaishnavishinde45559@gmail.com",
    pass: "wiwfmvuxpoperyup"
  }
});

const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: "vaishnavishinde45559@gmail.com",
      to,
      subject,
      html
    });

    console.log("Email sent to:", to);

  } catch (err) {
    console.log("Email error:", err);
  }
};

module.exports = sendEmail;