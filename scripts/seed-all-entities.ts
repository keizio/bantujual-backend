import { DataSource } from 'typeorm';
import { config } from 'dotenv';

config();

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432'),
  username: process.env.DATABASE_USERNAME || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'brightflow',
  entities: [__dirname + '/src/**/entities/*.entity{.ts,.js}'],
});

const USER_ID = 'eff1c28d-1a31-4e1a-a20f-39b852194f40';

async function seed() {
  console.log('Connecting to database...');
  await dataSource.initialize();

  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();

  try {
    console.log('Seeding data for user:', USER_ID);

    // Check if user exists
    const user = await queryRunner.query(
      'SELECT id, email FROM users WHERE id = $1',
      [USER_ID],
    );
    if (user.length === 0) {
      console.log('User not found. Creating user...');
      await queryRunner.query(
        `INSERT INTO users (id, email, "passwordHash", "firstName", "lastName", role, "isActive", "createdAt", "updatedAt")
         VALUES ($1, 'demo@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIq.z7NQeG', 'Demo', 'User', 'user', true, NOW(), NOW())`,
        [USER_ID],
      );
      console.log('User created');
    }

    // Seed Settings
    console.log('Seeding Settings...');
    const settingsExists = await queryRunner.query(
      'SELECT id FROM settings WHERE "userId" = $1',
      [USER_ID],
    );
    if (settingsExists.length === 0) {
      await queryRunner.query(
        `INSERT INTO settings (id, "userId", business, invoice, ai, notifications, banking, "taxProvider", "taxZones", "shippingRules", "updatedAt")
         VALUES (gen_random_uuid(), $1, 
           $2, $3, $4, $5, $6, $7, $8, $9, NOW())`,
        [
          USER_ID,
          JSON.stringify({
            name: 'Demo Business',
            logo: 'https://example.com/logo.png',
            address: '123 Main St, Jakarta, Indonesia',
            phone: '+62812345678',
            email: 'demo@example.com',
            website: 'https://demobusiness.com',
            taxId: '01.234.567.8-901.000',
          }),
          JSON.stringify({
            prefix: 'INV',
            nextNumber: 1001,
            defaultDueDays: 30,
            defaultTaxRate: 11,
            defaultPaymentTerms: 'Net 30',
            notes: 'Thank you for your business',
            footerText: 'Powered by Chat Nota',
          }),
          JSON.stringify({
            confidenceThreshold: 0.75,
            autoReply: false,
            autoCreateLead: true,
            sentimentAnalysis: true,
            activeProvider: 'openai',
            fallbackProviders: ['claude', 'gemini'],
          }),
          JSON.stringify({
            newLead: true,
            invoicePaid: true,
            invoiceOverdue: true,
            weeklyReport: true,
          }),
          JSON.stringify({
            bankName: 'Bank Central Asia',
            accountNumber: '1234567890',
            accountName: 'Demo Business',
            swiftCode: 'BBBAIDJA',
          }),
          JSON.stringify({ provider: 'manual', enabled: false }),
          JSON.stringify([]),
          JSON.stringify([]),
        ],
      );
      console.log('Settings created');
    }

    // Seed Subscription Plans
    console.log('Seeding Subscription Plans...');
    const planCount = await queryRunner.query(
      'SELECT COUNT(*) FROM subscription_plans',
    );
    if (parseInt(planCount[0].count) === 0) {
      const plans = [
        {
          id: 'plan-starter',
          name: 'Starter',
          price: 49000,
          priceDisplay: 'Rp 49.000/bulan',
          description: 'Perfect for small businesses',
          features: JSON.stringify([
            '100 leads/month',
            '50 invoices/month',
            'Basic AI features',
            'Email support',
          ]),
          cta: 'Get Started',
          popular: false,
          billingPeriod: 'monthly',
        },
        {
          id: 'plan-growth',
          name: 'Growth',
          price: 149000,
          priceDisplay: 'Rp 149.000/bulan',
          description: 'For growing businesses',
          features: JSON.stringify([
            '500 leads/month',
            '200 invoices/month',
            'Advanced AI features',
            'Priority support',
            'Analytics dashboard',
          ]),
          cta: 'Get Started',
          popular: true,
          billingPeriod: 'monthly',
        },
        {
          id: 'plan-enterprise',
          name: 'Enterprise',
          price: 499000,
          priceDisplay: 'Rp 499.000/bulan',
          description: 'For large businesses',
          features: JSON.stringify([
            'Unlimited leads',
            'Unlimited invoices',
            'All AI features',
            '24/7 support',
            'Custom integrations',
            'Dedicated account manager',
          ]),
          cta: 'Contact Sales',
          popular: false,
          billingPeriod: 'monthly',
        },
      ];
      for (const plan of plans) {
        await queryRunner.query(
          `INSERT INTO subscription_plans (id, name, price, "priceDisplay", description, features, cta, popular, "isActive", "billingPeriod", "billingInterval", "createdAt", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, 'monthly', 1, NOW(), NOW())`,
          [
            plan.id,
            plan.name,
            plan.price,
            plan.priceDisplay,
            plan.description,
            plan.features,
            plan.cta,
            plan.popular,
          ],
        );
      }
      console.log('Subscription plans created');
    }

    // Seed Subscription
    console.log('Seeding Subscription...');
    const subExists = await queryRunner.query(
      'SELECT id FROM subscriptions WHERE "userId" = $1',
      [USER_ID],
    );
    if (subExists.length === 0) {
      await queryRunner.query(
        `INSERT INTO subscriptions (id, "userId", "planId", status, "startDate", "endDate", "nextBillingDate", amount, "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, 'plan-growth', 'active', NOW(), NOW() + INTERVAL '30 days', NOW() + INTERVAL '30 days', 149000, NOW(), NOW())`,
        [USER_ID],
      );
      console.log('Subscription created');
    }

    // Seed Integrations
    console.log('Seeding Integrations...');
    const intCount = await queryRunner.query(
      'SELECT COUNT(*) FROM integrations WHERE "userId" = $1',
      [USER_ID],
    );
    if (parseInt(intCount[0].count) === 0) {
      const integrations = [
        {
          provider: 'instagram',
          status: 'connected',
          accessToken: 'dummy_instagram_token_' + Date.now(),
        },
        {
          provider: 'whatsapp',
          status: 'connected',
          accessToken: 'dummy_whatsapp_token_' + Date.now(),
        },
        {
          provider: 'stripe',
          status: 'connected',
          accessToken: 'dummy_stripe_token_' + Date.now(),
        },
        {
          provider: 'xendit',
          status: 'connected',
          accessToken: 'dummy_xendit_token_' + Date.now(),
        },
      ];
      for (const int of integrations) {
        await queryRunner.query(
          `INSERT INTO integrations (id, "userId", provider, status, "accessToken", "createdAt", "updatedAt")
           VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW(), NOW())`,
          [USER_ID, int.provider, int.status, int.accessToken],
        );
      }
      console.log('Integrations created');
    }

    // Seed Leads
    console.log('Seeding Leads...');
    const leadCount = await queryRunner.query(
      'SELECT COUNT(*) FROM leads WHERE "userId" = $1',
      [USER_ID],
    );
    if (parseInt(leadCount[0].count) === 0) {
      const leads = [
        {
          platform: 'instagram',
          platformMessageId: 'ig_msg_001',
          authorName: 'Ahmad Wijaya',
          authorUsername: 'ahmad_wijaya',
          message:
            'Halo, saya interested dengan produk 你们 的服务. Berapa harganya?',
          intent: 'price_request',
          confidenceScore: 0.85,
          status: 'new',
          extractedData: {
            name: 'Ahmad Wijaya',
            phone: '+628123456789',
            budget: '5-10 juta',
          },
        },
        {
          platform: 'whatsapp',
          platformMessageId: 'wa_msg_001',
          authorName: 'Siti Rahayu',
          authorUsername: 'siti.rahayu',
          message:
            'Hi, saya butuh bantuan untuk project besar. Apakah bisa discuss lebih lanjut?',
          intent: 'enterprise_request',
          confidenceScore: 0.92,
          status: 'qualified',
          extractedData: {
            name: 'Siti Rahayu',
            email: 'siti@company.com',
            company: 'PT Maju Jaya',
            budget: '50+ juta',
          },
        },
        {
          platform: 'instagram',
          platformMessageId: 'ig_msg_002',
          authorName: 'Budi Santoso',
          authorUsername: 'budi_santosoo',
          message: 'Ada masalah dengan order saya nomor 12345, tolong cek',
          intent: 'support',
          confidenceScore: 0.78,
          status: 'contacted',
          extractedData: { name: 'Budi Santoso', phone: '+628987654321' },
        },
        {
          platform: 'twitter',
          platformMessageId: 'tw_msg_001',
          authorName: 'Dewi Lestari',
          authorUsername: 'dewilestari',
          message: 'Looks great! Interested to buy, DM sent',
          intent: 'high_interest',
          confidenceScore: 0.95,
          status: 'converted',
          extractedData: { name: 'Dewi Lestari', email: 'dewi@email.com' },
        },
        {
          platform: 'whatsapp',
          platformMessageId: 'wa_msg_002',
          authorName: 'Rudi Hermawan',
          authorUsername: 'rudi.h',
          message: 'Apakah ada discount untuk bulk order?',
          intent: 'price_request',
          confidenceScore: 0.88,
          status: 'new',
          extractedData: { name: 'Rudi Hermawan', budget: '10-20 juta' },
        },
      ];
      for (const lead of leads) {
        await queryRunner.query(
          `INSERT INTO leads (id, "userId", platform, "platformMessageId", "authorName", "authorUsername", message, intent, "confidenceScore", status, "extractedData", "createdAt", "updatedAt")
           VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())`,
          [
            USER_ID,
            lead.platform,
            lead.platformMessageId,
            lead.authorName,
            lead.authorUsername,
            lead.message,
            lead.intent,
            lead.confidenceScore,
            lead.status,
            JSON.stringify(lead.extractedData),
          ],
        );
      }
      console.log('Leads created');
    }

    // Seed Lead Interactions
    console.log('Seeding Lead Interactions...');
    const interactionCount = await queryRunner.query(
      'SELECT COUNT(*) FROM lead_interactions',
    );
    if (parseInt(interactionCount[0].count) === 0) {
      const leads = await queryRunner.query(
        'SELECT id, "authorName", status FROM leads WHERE "userId" = $1',
        [USER_ID],
      );

      const interactions: {
        leadId: string;
        type: string;
        content: string;
        metadata?: Record<string, any>;
      }[] = [];
      for (const lead of leads) {
        if (lead.status === 'new') {
          interactions.push({
            leadId: lead.id,
            type: 'reply',
            content: `Hi ${lead.authorName}, thank you for reaching out! How can we help you today?`,
          });
          interactions.push({
            leadId: lead.id,
            type: 'status_change',
            content: 'Status changed to contacted',
            metadata: { oldStatus: 'new', newStatus: 'contacted' },
          });
        } else if (lead.status === 'contacted') {
          interactions.push({
            leadId: lead.id,
            type: 'add_note',
            content: 'Customer requested follow-up call next week',
            metadata: { noteType: 'follow-up' },
          });
        } else if (lead.status === 'qualified') {
          interactions.push({
            leadId: lead.id,
            type: 'reply',
            content: `Hi ${lead.authorName}, we'd be happy to discuss your project. Let's schedule a call.`,
          });
          interactions.push({
            leadId: lead.id,
            type: 'create_invoice',
            content: 'Invoice created for initial consultation',
            metadata: { invoiceId: 'INV-2024-002' },
          });
          interactions.push({
            leadId: lead.id,
            type: 'status_change',
            content: 'Lead qualified - high potential client',
            metadata: { oldStatus: 'new', newStatus: 'qualified' },
          });
        } else if (lead.status === 'converted') {
          interactions.push({
            leadId: lead.id,
            type: 'reply',
            content: `Thank you for your interest ${lead.authorName}! We've sent the proposal to your email.`,
          });
          interactions.push({
            leadId: lead.id,
            type: 'create_invoice',
            content: 'Invoice INV-2024-001 created and sent',
            metadata: { invoiceId: 'INV-2024-001' },
          });
          interactions.push({
            leadId: lead.id,
            type: 'status_change',
            content: 'Lead converted to customer',
            metadata: { oldStatus: 'qualified', newStatus: 'converted' },
          });
        }
      }

      for (const interaction of interactions) {
        await queryRunner.query(
          `INSERT INTO lead_interactions (id, "leadId", type, content, metadata, "createdAt")
           VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW() - INTERVAL '1 hour')`,
          [
            interaction.leadId,
            interaction.type,
            interaction.content,
            interaction.metadata ? JSON.stringify(interaction.metadata) : null,
          ],
        );
      }
      console.log('Lead interactions created');
    }

    // Seed Invoices
    console.log('Seeding Invoices...');
    const invoiceCount = await queryRunner.query(
      'SELECT COUNT(*) FROM invoices WHERE "userId" = $1',
      [USER_ID],
    );
    if (parseInt(invoiceCount[0].count) === 0) {
      const invoices = [
        {
          invoiceNumber: 'INV-2024-001',
          clientName: 'PT Maju Jaya',
          clientEmail: 'finance@majujaya.com',
          clientPhone: '+62811234567',
          clientAddress: 'Jl. Sudirman No. 123, Jakarta',
          subtotal: 5000000,
          taxRate: 11,
          taxAmount: 550000,
          discountAmount: 0,
          total: 5550000,
          status: 'paid',
          paidAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          dueDate: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000),
        },
        {
          invoiceNumber: 'INV-2024-002',
          clientName: 'CV Berkah Sejahtera',
          clientEmail: 'admin@berkahsejahtera.co.id',
          clientPhone: '+62822345678',
          clientAddress: 'Jl. Thamrin No. 45, Surabaya',
          subtotal: 2500000,
          taxRate: 11,
          taxAmount: 275000,
          discountAmount: 250000,
          total: 2525000,
          status: 'pending',
          dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        },
        {
          invoiceNumber: 'INV-2024-003',
          clientName: 'Toko Online Sejahtera',
          clientEmail: 'keuangan@tokoonline.id',
          clientPhone: '+62833456789',
          clientAddress: 'Jl. Braga No. 78, Bandung',
          subtotal: 1000000,
          taxRate: 11,
          taxAmount: 110000,
          discountAmount: 0,
          total: 1110000,
          status: 'overdue',
          dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
        {
          invoiceNumber: 'INV-2024-004',
          clientName: 'Agus Salim',
          clientEmail: 'agus.salim@email.com',
          clientPhone: '+62844567890',
          clientAddress: 'Jl. Dago No. 12, Bandung',
          subtotal: 750000,
          taxRate: 11,
          taxAmount: 82500,
          discountAmount: 0,
          total: 832500,
          status: 'draft',
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      ];
      for (const inv of invoices) {
        await queryRunner.query(
          `INSERT INTO invoices (id, "invoiceNumber", "userId", "clientName", "clientEmail", "clientPhone", "clientAddress", subtotal, "taxRate", "taxAmount", "discountAmount", total, status, "paidAt", "dueDate", "createdAt", "updatedAt")
           VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), NOW())`,
          [
            inv.invoiceNumber,
            USER_ID,
            inv.clientName,
            inv.clientEmail,
            inv.clientPhone,
            inv.clientAddress,
            inv.subtotal,
            inv.taxRate,
            inv.taxAmount,
            inv.discountAmount,
            inv.total,
            inv.status,
            inv.paidAt,
            inv.dueDate,
          ],
        );
      }
      console.log('Invoices created');
    }

    // Seed Invoice Items
    console.log('Seeding Invoice Items...');
    const itemCount = await queryRunner.query(
      'SELECT COUNT(*) FROM invoice_items',
    );
    if (parseInt(itemCount[0].count) === 0) {
      const invoiceIds = await queryRunner.query(
        'SELECT id, "invoiceNumber" FROM invoices WHERE "userId" = $1',
        [USER_ID],
      );
      const items = [
        {
          invoiceNumber: 'INV-2024-001',
          description: 'Consulting Services',
          quantity: 10,
          unitPrice: 500000,
        },
        {
          invoiceNumber: 'INV-2024-002',
          description: 'Web Development',
          quantity: 1,
          unitPrice: 2500000,
        },
        {
          invoiceNumber: 'INV-2024-003',
          description: 'Marketing Package',
          quantity: 2,
          unitPrice: 500000,
        },
        {
          invoiceNumber: 'INV-2024-004',
          description: 'UI/UX Design',
          quantity: 1,
          unitPrice: 750000,
        },
      ];
      for (const item of items) {
        const inv = invoiceIds.find(
          (i: any) => i.invoiceNumber === item.invoiceNumber,
        );
        if (inv) {
          await queryRunner.query(
            `INSERT INTO invoice_items (id, "invoiceId", description, quantity, "unitPrice", amount)
             VALUES (gen_random_uuid(), $1, $2, $3, $4, $5)`,
            [
              inv.id,
              item.description,
              item.quantity,
              item.unitPrice,
              item.quantity * item.unitPrice,
            ],
          );
        }
      }
      console.log('Invoice items created');
    }

    // Seed User Sessions
    console.log('Seeding User Sessions...');
    const sessionCount = await queryRunner.query(
      'SELECT COUNT(*) FROM user_sessions WHERE "userId" = $1',
      [USER_ID],
    );
    if (parseInt(sessionCount[0].count) === 0) {
      const sessions = [
        {
          deviceInfo: 'Chrome on Windows',
          ipAddress: '192.168.1.100',
          location: 'Jakarta, Indonesia',
        },
        {
          deviceInfo: 'Safari on iPhone',
          ipAddress: '192.168.1.101',
          location: 'Bandung, Indonesia',
        },
      ];
      for (const session of sessions) {
        await queryRunner.query(
          `INSERT INTO user_sessions (id, "userId", "deviceInfo", "ipAddress", location, "isActive", "createdAt")
           VALUES (gen_random_uuid(), $1, $2, $3, $4, true, NOW() - INTERVAL '1 day')`,
          [USER_ID, session.deviceInfo, session.ipAddress, session.location],
        );
      }
      console.log('User sessions created');
    }

    console.log('\n✅ Seed completed successfully!');
  } catch (error) {
    console.error('Error during seeding:', error);
  } finally {
    await queryRunner.release();
    await dataSource.destroy();
  }
}

seed();
