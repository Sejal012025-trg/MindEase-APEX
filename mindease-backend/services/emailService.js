const nodemailer = require('nodemailer');
const handlebars = require('handlebars');
const fs = require('fs').promises;
const path = require('path');

class EmailService {
  constructor() {
    this.transporter = null;
    this.templates = {};
  }

  // Initialize email transporter
  async init() {
    try {
      console.log('📧 Initializing email service...');

      // Configure SMTP transporter (using Gmail)
      // For production, use SendGrid, AWS SES, or similar service
      this.transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail',
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587'),
        secure: process.env.EMAIL_SECURE === 'true',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD // Use App Password for Gmail
        }
      });

      // Verify connection
      await this.transporter.verify();
      console.log('✅ Email service initialized successfully');

      // Load email templates
      await this.loadTemplates();
    } catch (error) {
      console.error('❌ Failed to initialize email service:', error.message);
      console.log('Email notifications will be disabled');
    }
  }

  // Load email templates
  async loadTemplates() {
    try {
      const templatesDir = path.join(__dirname, '../templates/email');
      
      const templateFiles = [
        'appointment-reminder.hbs',
        'daily-tips.hbs',
        'weekly-digest.hbs',
        'welcome.hbs',
        'password-reset.hbs'
      ];

      for (const file of templateFiles) {
        const templatePath = path.join(templatesDir, file);
        try {
          const content = await fs.readFile(templatePath, 'utf-8');
          const templateName = file.replace('.hbs', '');
          this.templates[templateName] = handlebars.compile(content);
        } catch (error) {
          console.warn(`⚠️ Template ${file} not found, will use fallback`);
        }
      }

      console.log(`✅ Loaded ${Object.keys(this.templates).length} email templates`);
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  }

  // Send email using template
  async sendEmail(to, subject, templateName, data) {
    if (!this.transporter) {
      console.log('Email service not initialized, skipping email');
      return false;
    }

    try {
      let html;
      
      if (this.templates[templateName]) {
        html = this.templates[templateName](data);
      } else {
        // Fallback to simple HTML
        html = this.generateFallbackHTML(subject, data);
      }

      const mailOptions = {
        from: `"APEX" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
        text: this.htmlToText(html) // Plain text alternative
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log(`✅ Email sent to ${to}: ${info.messageId}`);
      return true;
    } catch (error) {
      console.error(`❌ Failed to send email to ${to}:`, error.message);
      return false;
    }
  }

  // Send appointment reminder email
  async sendAppointmentReminder(user, appointment, counsellor, hoursUntil) {
    const data = {
      userName: user.name,
      counsellorName: counsellor.name,
      appointmentDate: new Date(appointment.date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      appointmentTime: new Date(appointment.date).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      hoursUntil,
      appointmentId: appointment._id,
      appUrl: process.env.APP_URL || 'http://localhost:3000'
    };

    const subject = hoursUntil <= 1 
      ? 'Your appointment is starting soon!'
      : `Reminder: Appointment in ${hoursUntil} hours`;

    return await this.sendEmail(
      user.email,
      subject,
      'appointment-reminder',
      data
    );
  }

  // Send daily wellness tip
  async sendDailyTip(user) {
    const tips = [
      {
        title: 'Practice Mindful Breathing',
        content: 'Take 5 minutes today to focus on your breath. Breathe in for 4 counts, hold for 7, and exhale for 8.',
        action: 'Try Breathing Exercise',
        actionUrl: '/wellness/breathing'
      },
      {
        title: 'Journal Your Thoughts',
        content: 'Writing about your feelings can help process emotions and reduce stress. Try journaling for just 10 minutes today.',
        action: 'Start Journaling',
        actionUrl: '/journal'
      },
      {
        title: 'Connect with Community',
        content: 'Sharing experiences and supporting others can boost your mood. Visit the forum to connect with others.',
        action: 'Visit Forum',
        actionUrl: '/forum'
      },
      {
        title: 'Talk to Your AI Companion',
        content: 'Sometimes it helps to talk things through. Our AI chat is here to listen and provide support 24/7.',
        action: 'Start Chatting',
        actionUrl: '/chat'
      },
      {
        title: 'Schedule Self-Care Time',
        content: 'Book time with a professional counsellor to discuss your mental health goals and challenges.',
        action: 'Book Appointment',
        actionUrl: '/counseling'
      }
    ];

    const randomTip = tips[Math.floor(Math.random() * tips.length)];

    const data = {
      userName: user.name,
      tipTitle: randomTip.title,
      tipContent: randomTip.content,
      actionText: randomTip.action,
      actionUrl: `${process.env.APP_URL || 'http://localhost:3000'}${randomTip.actionUrl}`,
      appUrl: process.env.APP_URL || 'http://localhost:3000'
    };

    return await this.sendEmail(
      user.email,
      `Daily Wellness Tip: ${randomTip.title}`,
      'daily-tips',
      data
    );
  }

  // Send weekly digest
  async sendWeeklyDigest(user, stats) {
    const data = {
      userName: user.name,
      stats: {
        journalEntries: stats.journalEntries || 0,
        forumPosts: stats.forumPosts || 0,
        appointments: stats.appointments || 0,
        chatSessions: stats.chatSessions || 0
      },
      insights: this.generateInsights(stats),
      topEmotion: stats.topEmotion || 'calm',
      appUrl: process.env.APP_URL || 'http://localhost:3000'
    };

    return await this.sendEmail(
      user.email,
      'Your Weekly APEX Progress',
      'weekly-digest',
      data
    );
  }

  // Send welcome email
  async sendWelcomeEmail(user) {
    const data = {
      userName: user.name,
      appUrl: process.env.APP_URL || 'http://localhost:3000'
    };

    return await this.sendEmail(
      user.email,
      'Welcome to APEX! 🌟',
      'welcome',
      data
    );
  }

  // Send password reset email
  async sendPasswordResetEmail(user, resetToken) {
    const data = {
      userName: user.name,
      resetUrl: `${process.env.APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`,
      expiryHours: 1,
      appUrl: process.env.APP_URL || 'http://localhost:3000'
    };

    return await this.sendEmail(
      user.email,
      'Reset Your APEX Password',
      'password-reset',
      data
    );
  }

  // Generate insights from stats
  generateInsights(stats) {
    const insights = [];

    if (stats.journalEntries > 0) {
      insights.push(`You maintained your journaling habit with ${stats.journalEntries} entries this week! 📝`);
    } else {
      insights.push('Try starting a journal to track your emotional journey 📝');
    }

    if (stats.appointments > 0) {
      insights.push(`You attended ${stats.appointments} counselling session${stats.appointments > 1 ? 's' : ''}! 👏`);
    }

    if (stats.forumPosts > 0) {
      insights.push(`You engaged with the community through ${stats.forumPosts} post${stats.forumPosts > 1 ? 's' : ''}! 💬`);
    }

    return insights;
  }

  // Convert HTML to plain text (simple version)
  htmlToText(html) {
    return html
      .replace(/<style[^>]*>.*<\/style>/gm, '')
      .replace(/<[^>]+>/gm, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Fallback HTML generator
  generateFallbackHTML(subject, data) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 28px;">APEX</h1>
        </div>
        
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2 style="color: #667eea; margin-top: 0;">${subject}</h2>
          <p>Hello ${data.userName || 'there'},</p>
          <p>${JSON.stringify(data)}</p>
          <p style="margin-top: 30px;">
            <a href="${data.appUrl || 'http://localhost:3000'}" 
               style="display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px;">
              Visit MindEase
            </a>
          </p>
        </div>
        
        <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
          <p>You're receiving this email because you signed up for MindEase.</p>
          <p>© 2024 MindEase. All rights reserved.</p>
        </div>
      </body>
      </html>
    `;
  }
}

// Export singleton instance
const emailService = new EmailService();

module.exports = emailService;
