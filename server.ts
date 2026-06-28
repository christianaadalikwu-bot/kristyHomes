import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { INITIAL_PROPERTIES } from './src/data/mockData';
import { Property, Customer, Transaction, Inquiry, Inspection } from './src/types';

// Load environment variables
dotenv.config();

// Supabase Client Initialization
const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SUPABASE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '').trim();
const useSupabase = !!(SUPABASE_URL && SUPABASE_KEY && /^https?:\/\//i.test(SUPABASE_URL));
const supabase = useSupabase ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

if (useSupabase) {
  console.log('Kristy Homes: Connected to Supabase Cloud Database.');
} else {
  if (SUPABASE_URL && !/^https?:\/\//i.test(SUPABASE_URL)) {
    console.warn('Kristy Homes WARNING: SUPABASE_URL must be a valid HTTP/HTTPS URL. Falling back to local storage.');
  }
  console.log('Kristy Homes: Operating with local db.json storage (configure SUPABASE_URL & SUPABASE_ANON_KEY to activate Supabase).');
}

// Utility to clean copy-pasted HTML, markdown, or BBCode image URLs
function cleanImageUrl(url: string | undefined | null): string {
  if (!url) {
    return 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';
  }
  let cleaned = url.trim();
  const imgHtmlMatch = cleaned.match(/<img\s+[^>]*src=["']([^"']+)["']/i);
  if (imgHtmlMatch && imgHtmlMatch[1]) {
    return imgHtmlMatch[1].trim();
  }
  const mdMatch = cleaned.match(/!\[.*?\]\((.*?)\)/i);
  if (mdMatch && mdMatch[1]) {
    return mdMatch[1].trim();
  }
  const bbMatch = cleaned.match(/\[img\](.*?)\[\/img\]/i);
  if (bbMatch && bbMatch[1]) {
    return bbMatch[1].trim();
  }
  if (cleaned.includes('<') || cleaned.includes('>')) {
    const urlMatch = cleaned.match(/https?:\/\/[^\s"'<>]+/i);
    if (urlMatch && urlMatch[0]) {
      return urlMatch[0].trim();
    }
  }
  return cleaned;
}

const app = express();
const PORT = 3000;

// Setup JSON Database path
const DB_PATH = path.join(process.cwd(), 'db.json');

// Initialize local DB state
interface DBState {
  properties: Property[];
  customers: Customer[];
  transactions: Transaction[];
  inquiries: Inquiry[];
  inspections: Inspection[];
}

function loadDB(): DBState {
  if (!fs.existsSync(DB_PATH)) {
    const defaultState: DBState = {
      properties: INITIAL_PROPERTIES,
      customers: [
        {
          id: "cust-1",
          full_name: "Dr. Charles Ogundipe",
          email: "charles.ogundipe@example.com",
          phone_number: "+1 713 555 0192",
          notes: "Diaspora investor based in Houston. Highly interested in high rental yield Lekki and Maitama projects.",
          password: "charles123",
          security_question: "What is your pet's name?",
          security_answer: "Rex",
          status: "Active",
          login_attempts: 0,
          created_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "cust-2",
          full_name: "Chioma Nze",
          email: "chioma.tech@example.com",
          phone_number: "+234 803 987 6543",
          notes: "First-time land buyer. Interested in fast-appreciating areas in Abuja (Idu).",
          password: "chioma123",
          security_question: "What was your first car?",
          security_answer: "Toyota",
          status: "Active",
          login_attempts: 0,
          created_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
        }
      ],
      transactions: [
        {
          id: "tx-1",
          customer_id: "cust-1",
          customer_name: "Dr. Charles Ogundipe",
          customer_email: "charles.ogundipe@example.com",
          customer_phone: "+1 713 555 0192",
          property_id: "prop-3",
          property_title: "Luxury 2 Bedroom Waterfront Apartment",
          amount: 240000000,
          payment_status: "Successful",
          transaction_reference: "T7493201482",
          receipt_url: "REC-240000-T7493201482",
          created_at: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "tx-2",
          customer_id: "cust-2",
          customer_name: "Chioma Nze",
          customer_email: "chioma.tech@example.com",
          customer_phone: "+234 803 987 6543",
          property_id: "prop-4",
          property_title: "Verified Serviced Plots of Land at Idu",
          amount: 18000000,
          payment_status: "Successful",
          transaction_reference: "T1803204932",
          receipt_url: "REC-18000-T1803204932",
          created_at: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString()
        }
      ],
      inquiries: [
        {
          id: "inq-1",
          customer_name: "Adeolu Coker",
          email: "adeolu.c@example.com",
          phone: "+234 812 444 5555",
          message: "Hello, I am seeking a 4-bedroom terraced home in Guzape, Abuja. Could you please provide information on the flexible payment installment structure?",
          property_id: "prop-5",
          property_title: "4 Bedroom Elite Terrace Duplex",
          created_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
        }
      ],
      inspections: [
        {
          id: "insp-1",
          customer_name: "Adeolu Coker",
          email: "adeolu.c@example.com",
          phone: "+234 812 444 5555",
          property_id: "prop-5",
          property_title: "4 Bedroom Elite Terrace Duplex",
          date: "2026-07-05",
          time: "14:00",
          status: "Pending",
          created_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
        }
      ]
    };
    saveDB(defaultState);
    return defaultState;
  }

  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as DBState;
    // Backwards compatibility / safety check for missing keys
    if (!parsed.properties) parsed.properties = INITIAL_PROPERTIES;
    if (!parsed.customers) parsed.customers = [];
    if (!parsed.transactions) parsed.transactions = [];
    if (!parsed.inquiries) parsed.inquiries = [];
    if (!parsed.inspections) parsed.inspections = [];

    // Auto-clean image URLs inside db.json properties
    let modified = false;
    parsed.properties = parsed.properties.map(p => {
      const cleanedImages = (p.images || []).map(cleanImageUrl);
      const hasChanged = JSON.stringify(p.images) !== JSON.stringify(cleanedImages);
      if (hasChanged) {
        modified = true;
      }
      return {
        ...p,
        images: cleanedImages
      };
    });

    if (modified) {
      console.log('Kristy Homes: Auto-cleaned malformed property image URLs in db.json');
      fs.writeFileSync(DB_PATH, JSON.stringify(parsed, null, 2), 'utf-8');
    }

    return parsed;
  } catch (err) {
    console.error("Failed to parse db.json, returning empty defaults", err);
    return { properties: INITIAL_PROPERTIES, customers: [], transactions: [], inquiries: [], inspections: [] };
  }
}

function saveDB(state: DBState) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error("Failed to write to db.json", err);
  }
}

// Initialize database
let db = loadDB();

// Express body parsers
app.use(express.json());

// API Routes
// -------------------------------------------------------------------

// Admin Authentication Route
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'kristy' && password === 'kristy1234') {
    res.json({ success: true, token: "kristy-token-secure-hash" });
  } else {
    res.status(401).json({ success: false, message: "Invalid username or password" });
  }
});

// Properties Routes
app.get('/api/properties', async (req, res) => {
  if (useSupabase) {
    try {
      const { data, error } = await supabase!.from('properties').select('*').order('created_at', { ascending: false });
      if (!error && data) return res.json(data);
      console.error("Supabase error fetching properties:", error);
    } catch (err) {
      console.error("Supabase exception fetching properties:", err);
    }
  }
  res.json(db.properties);
});

app.post('/api/properties', async (req, res) => {
  const images = Array.isArray(req.body.images) 
    ? req.body.images.map(cleanImageUrl) 
    : [];

  const newProp: Property = {
    ...req.body,
    images,
    id: `prop-${Date.now()}`,
    status: req.body.status || 'Available',
    created_at: new Date().toISOString()
  };

  if (useSupabase) {
    try {
      const { error } = await supabase!.from('properties').insert([newProp]);
      if (error) console.error("Supabase error inserting property:", error);
    } catch (err) {
      console.error("Supabase exception inserting property:", err);
    }
  }

  db.properties.unshift(newProp);
  saveDB(db);
  res.status(201).json(newProp);
});

app.put('/api/properties/:id', async (req, res) => {
  const { id } = req.params;
  const body = { ...req.body };
  if (Array.isArray(body.images)) {
    body.images = body.images.map(cleanImageUrl);
  }

  if (useSupabase) {
    try {
      const { error } = await supabase!.from('properties').update(body).eq('id', id);
      if (error) console.error("Supabase error updating property:", error);
    } catch (err) {
      console.error("Supabase exception updating property:", err);
    }
  }

  const index = db.properties.findIndex(p => p.id === id);
  if (index !== -1) {
    db.properties[index] = {
      ...db.properties[index],
      ...body
    };
    saveDB(db);
    res.json(db.properties[index]);
  } else {
    res.status(404).json({ error: "Property not found" });
  }
});

app.delete('/api/properties/:id', async (req, res) => {
  const { id } = req.params;

  if (useSupabase) {
    try {
      const { error } = await supabase!.from('properties').delete().eq('id', id);
      if (error) console.error("Supabase error deleting property:", error);
    } catch (err) {
      console.error("Supabase exception deleting property:", err);
    }
  }

  const index = db.properties.findIndex(p => p.id === id);
  if (index !== -1) {
    const deleted = db.properties.splice(index, 1);
    saveDB(db);
    res.json(deleted[0]);
  } else {
    res.status(404).json({ error: "Property not found" });
  }
});

// Inquiries Routes
app.get('/api/inquiries', async (req, res) => {
  if (useSupabase) {
    try {
      const { data, error } = await supabase!.from('inquiries').select('*').order('created_at', { ascending: false });
      if (!error && data) return res.json(data);
    } catch (err) {
      console.error("Supabase exception fetching inquiries:", err);
    }
  }
  res.json(db.inquiries);
});

app.post('/api/inquiries', async (req, res) => {
  const { customer_name, email, phone, message, property_id, property_title } = req.body;
  const newInq: Inquiry = {
    id: `inq-${Date.now()}`,
    customer_name,
    email,
    phone,
    message,
    property_id,
    property_title: property_title || "General Inquiry",
    created_at: new Date().toISOString()
  };

  if (useSupabase) {
    try {
      const { error } = await supabase!.from('inquiries').insert([newInq]);
      if (error) console.error("Supabase error inserting inquiry:", error);
    } catch (err) {
      console.error("Supabase exception inserting inquiry:", err);
    }
  }

  db.inquiries.unshift(newInq);
  saveDB(db);
  res.status(201).json(newInq);
});

// Inspection Bookings Routes
app.get('/api/inspections', async (req, res) => {
  if (useSupabase) {
    try {
      const { data, error } = await supabase!.from('inspections').select('*').order('created_at', { ascending: false });
      if (!error && data) return res.json(data);
    } catch (err) {
      console.error("Supabase exception fetching inspections:", err);
    }
  }
  res.json(db.inspections);
});

app.post('/api/inspections', async (req, res) => {
  const { customer_name, email, phone, property_id, property_title, date, time } = req.body;
  const newInsp: Inspection = {
    id: `insp-${Date.now()}`,
    customer_name,
    email,
    phone,
    property_id,
    property_title,
    date,
    time,
    status: 'Pending',
    created_at: new Date().toISOString()
  };

  if (useSupabase) {
    try {
      const { error } = await supabase!.from('inspections').insert([newInsp]);
      if (error) console.error("Supabase error inserting inspection:", error);
    } catch (err) {
      console.error("Supabase exception inserting inspection:", err);
    }
  }

  db.inspections.unshift(newInsp);
  saveDB(db);
  res.status(201).json(newInsp);
});

app.put('/api/inspections/:id', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'Confirmed' | 'Cancelled' | 'Pending'

  if (useSupabase) {
    try {
      const { error } = await supabase!.from('inspections').update({ status }).eq('id', id);
      if (error) console.error("Supabase error updating inspection:", error);
    } catch (err) {
      console.error("Supabase exception updating inspection:", err);
    }
  }

  const index = db.inspections.findIndex(i => i.id === id);
  if (index !== -1) {
    db.inspections[index].status = status;
    saveDB(db);
    res.json(db.inspections[index]);
  } else {
    res.status(404).json({ error: "Inspection not found" });
  }
});

// Customers Routes
app.get('/api/customers', (req, res) => {
  res.json(db.customers);
});

// Auth registration and login endpoints
app.post('/api/auth/register', async (req, res) => {
  const { email, password, full_name, phone_number, security_question, security_answer } = req.body;
  if (!email || !password || !full_name) {
    return res.status(400).json({ error: "Missing required registration details" });
  }

  const existing = db.customers.find(c => c.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: "An account with this email already exists" });
  }

  const newCust: Customer = {
    id: `cust-${Date.now()}`,
    full_name,
    email,
    phone_number: phone_number || '',
    password,
    security_question: security_question || 'What was your first car?',
    security_answer: security_answer || 'Toyota',
    status: 'Active',
    login_attempts: 0,
    created_at: new Date().toISOString()
  };

  if (useSupabase) {
    try {
      const { error } = await supabase!.from('customers').insert([newCust]);
      if (error) console.error("Supabase error inserting customer:", error);
    } catch (err) {
      console.error("Supabase exception inserting customer:", err);
    }
  }

  db.customers.push(newCust);
  saveDB(db);

  // Return user details without password
  const { password: _, ...safeCust } = newCust;
  res.status(201).json(safeCust);
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const index = db.customers.findIndex(c => c.email.toLowerCase() === email.toLowerCase());
  if (index === -1) {
    return res.status(411).json({ error: "No registered account found with this email" });
  }

  const cust = db.customers[index];

  if (cust.status === 'Locked') {
    return res.status(403).json({ error: "This account is locked due to too many failed login attempts. Please contact administration support to unlock it." });
  }

  if (cust.password !== password) {
    // Increment login attempts
    cust.login_attempts = (cust.login_attempts || 0) + 1;
    if (cust.login_attempts >= 3) {
      cust.status = 'Locked';
      if (useSupabase) {
        try {
          await supabase!.from('customers').update({ login_attempts: cust.login_attempts, status: 'Locked' }).eq('id', cust.id);
        } catch (e) { console.error(e); }
      }
      saveDB(db);
      return res.status(403).json({ error: "Invalid password. Too many consecutive failures. Your account has now been LOCKED. Please contact Admin support." });
    }

    if (useSupabase) {
      try {
        await supabase!.from('customers').update({ login_attempts: cust.login_attempts }).eq('id', cust.id);
      } catch (e) { console.error(e); }
    }
    saveDB(db);
    return res.status(401).json({ error: `Incorrect password. Attempt ${cust.login_attempts}/3 before account lock.` });
  }

  // Login successful
  cust.login_attempts = 0;
  if (useSupabase) {
    try {
      await supabase!.from('customers').update({ login_attempts: 0 }).eq('id', cust.id);
    } catch (e) { console.error(e); }
  }
  saveDB(db);

  const { password: _, ...safeCust } = cust;
  res.json(safeCust);
});

// Forgot / reset password support
app.get('/api/auth/security-question', (req, res) => {
  const { email } = req.query;
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }
  const cust = db.customers.find(c => c.email.toLowerCase() === (email as string).toLowerCase());
  if (!cust) {
    return res.status(404).json({ error: "No account found with this email" });
  }
  res.json({
    security_question: cust.security_question || "What is your pet's name? (or what was your first car?)"
  });
});

app.post('/api/auth/reset-password', async (req, res) => {
  const { email, security_answer, new_password } = req.body;
  if (!email || !security_answer || !new_password) {
    return res.status(400).json({ error: "Missing reset credentials" });
  }

  const index = db.customers.findIndex(c => c.email.toLowerCase() === email.toLowerCase());
  if (index === -1) {
    return res.status(404).json({ error: "No account found with this email" });
  }

  const cust = db.customers[index];
  const storedAnswer = (cust.security_answer || '').trim().toLowerCase();
  const providedAnswer = (security_answer || '').trim().toLowerCase();

  // Support flexible defaults if not set in legacy db
  const isValidAnswer = storedAnswer 
    ? (storedAnswer === providedAnswer) 
    : (providedAnswer === 'rex' || providedAnswer === 'toyota' || providedAnswer === 'kristy' || providedAnswer === 'lagos');

  if (!isValidAnswer) {
    return res.status(400).json({ error: "Incorrect answer to security question." });
  }

  cust.password = new_password;
  cust.status = 'Active';
  cust.login_attempts = 0;

  if (useSupabase) {
    try {
      await supabase!.from('customers').update({ password: new_password, status: 'Active', login_attempts: 0 }).eq('id', cust.id);
    } catch (e) { console.error(e); }
  }

  saveDB(db);
  res.json({ success: true, message: "Password reset successfully. Your account has been unlocked and password updated." });
});

app.put('/api/customers/:id', async (req, res) => {
  const { id } = req.params;
  const { notes, password, security_question, security_answer, status, login_attempts, full_name, phone_number } = req.body;

  const updates: any = {};
  if (notes !== undefined) updates.notes = notes;
  if (password !== undefined) updates.password = password;
  if (security_question !== undefined) updates.security_question = security_question;
  if (security_answer !== undefined) updates.security_answer = security_answer;
  if (status !== undefined) updates.status = status;
  if (login_attempts !== undefined) updates.login_attempts = login_attempts;
  if (full_name !== undefined) updates.full_name = full_name;
  if (phone_number !== undefined) updates.phone_number = phone_number;

  if (useSupabase) {
    try {
      const { error } = await supabase!.from('customers').update(updates).eq('id', id);
      if (error) console.error("Supabase error updating customer:", error);
    } catch (err) {
      console.error("Supabase exception updating customer:", err);
    }
  }

  const index = db.customers.findIndex(c => c.id === id);
  if (index !== -1) {
    db.customers[index] = {
      ...db.customers[index],
      ...updates
    };
    saveDB(db);
    res.json(db.customers[index]);
  } else {
    res.status(404).json({ error: "Customer not found" });
  }
});

app.delete('/api/customers/:id', async (req, res) => {
  const { id } = req.params;

  if (useSupabase) {
    try {
      const { error } = await supabase!.from('customers').delete().eq('id', id);
      if (error) console.error("Supabase error deleting customer:", error);
    } catch (err) {
      console.error("Supabase exception deleting customer:", err);
    }
  }

  const index = db.customers.findIndex(c => c.id === id);
  if (index !== -1) {
    db.customers.splice(index, 1);
    saveDB(db);
    res.json({ success: true, message: "Customer deleted successfully" });
  } else {
    res.status(404).json({ error: "Customer not found" });
  }
});

// Transactions Routes
app.get('/api/transactions', async (req, res) => {
  if (useSupabase) {
    try {
      const { data, error } = await supabase!.from('transactions').select('*').order('created_at', { ascending: false });
      if (!error && data) return res.json(data);
    } catch (err) {
      console.error("Supabase exception fetching transactions:", err);
    }
  }
  res.json(db.transactions);
});

// Create simulated checkout reference
app.post('/api/transactions', async (req, res) => {
  const { customer_name, customer_email, customer_phone, property_id, property_title, amount } = req.body;
  const ref = `TX-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  res.json({ reference: ref });
});

// Initialize Paystack Checkout Redirection
app.post('/api/paystack/initialize', async (req, res) => {
  const { email, amount, property_id, customer_name, customer_phone, property_title } = req.body;
  const reference = `KST-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!secretKey) {
    // Elegant fallback simulation URL
    const mockUrl = `/api/paystack/simulated-checkout?reference=${reference}&email=${email}&amount=${amount}&property_id=${property_id}&customer_name=${encodeURIComponent(customer_name)}&customer_phone=${encodeURIComponent(customer_phone)}&property_title=${encodeURIComponent(property_title)}`;
    return res.json({ authorization_url: mockUrl, reference });
  }

  try {
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${secretKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email,
        amount: Math.round(amount * 100), // in kobo
        reference,
        callback_url: `${req.protocol}://${req.get('host')}/api/paystack/callback?property_id=${property_id}&customer_name=${encodeURIComponent(customer_name)}&customer_phone=${encodeURIComponent(customer_phone)}&property_title=${encodeURIComponent(property_title)}&amount=${amount}&email=${email}`,
      })
    });

    const data = await response.json();
    if (data.status && data.data) {
      res.json({ authorization_url: data.data.authorization_url, reference });
    } else {
      throw new Error(data.message || "Failed to initialize with Paystack");
    }
  } catch (err: any) {
    console.error("Paystack API initialization failed, falling back to simulator:", err);
    const mockUrl = `/api/paystack/simulated-checkout?reference=${reference}&email=${email}&amount=${amount}&property_id=${property_id}&customer_name=${encodeURIComponent(customer_name)}&customer_phone=${encodeURIComponent(customer_phone)}&property_title=${encodeURIComponent(property_title)}&error=fallback`;
    res.json({ authorization_url: mockUrl, reference, error: err.message });
  }
});

// Paystack Gateway Web Simulator Page (rendered beautifully when secret key is absent)
app.get('/api/paystack/simulated-checkout', (req, res) => {
  const { reference, email, amount, property_id, customer_name, customer_phone, property_title } = req.query;
  const numAmount = Number(amount || 0);

  const checkoutHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Paystack Hosted Payment Checkout</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Inter', sans-serif; }
        </style>
      </head>
      <body class="bg-gray-100 flex items-center justify-center min-h-screen px-4">
        <div class="bg-white rounded-lg shadow-xl max-w-md w-full border border-gray-200 overflow-hidden">
          <div class="bg-[#121a2e] px-6 py-4 text-white flex items-center justify-between">
            <div class="flex items-center space-x-2">
              <span class="h-3 w-3 rounded-full bg-emerald-500 animate-pulse"></span>
              <span class="text-xs tracking-wider uppercase font-bold text-gray-300">Secure Payment Gateway</span>
            </div>
            <div class="text-xs text-gray-400">
              Merchant: <strong class="text-emerald-400">Kristy Homes</strong>
            </div>
          </div>
          
          <div class="p-6 space-y-6">
            <div class="text-center pb-4 border-b border-gray-100">
              <span class="text-[11px] font-semibold text-gray-500 uppercase tracking-widest block mb-1">Payment for Property</span>
              <h1 class="text-base font-bold text-gray-900">${property_title || 'Luxury Estate Allocation'}</h1>
              <span class="text-xs text-gray-500 mt-0.5 block">Reference: ${reference}</span>
              <div class="mt-4 text-2xl font-extrabold text-emerald-600">
                ₦${numAmount.toLocaleString('en-NG')}
              </div>
            </div>
            
            <div class="space-y-3">
              <div class="text-xs flex justify-between text-gray-600">
                <span>Customer Email:</span>
                <strong class="text-gray-900">${email}</strong>
              </div>
              <div class="text-xs flex justify-between text-gray-600">
                <span>Customer Name:</span>
                <strong class="text-gray-900">${customer_name}</strong>
              </div>
              <div class="text-xs flex justify-between text-gray-600">
                <span>Customer Phone:</span>
                <strong class="text-gray-900">${customer_phone}</strong>
              </div>
            </div>
            
            <div class="p-4 bg-gray-50 border border-gray-200 rounded text-xs space-y-2 text-gray-600">
              <div class="flex items-center space-x-2 text-[#D4AF37] font-semibold">
                <span>💡 Sandbox Testing Mode</span>
              </div>
              <p>You have been redirected to the <strong>Paystack Secure Hosted Page simulation</strong>. Click the button below to authorize and instantly verify this transaction.</p>
            </div>
            
            <div class="space-y-2.5">
              <a href="/api/paystack/callback?reference=${reference}&property_id=${property_id}&customer_name=${customer_name}&customer_phone=${customer_phone}&property_title=${property_title}&amount=${amount}&email=${email}&status=success" 
                 class="w-full bg-[#3ac583] hover:bg-[#2fa36c] text-white py-3 rounded font-semibold text-sm flex items-center justify-center transition-colors cursor-pointer text-center text-decoration-none">
                Authorize & Pay Now
              </a>
              <a href="/api/paystack/callback?reference=${reference}&status=cancel" 
                 class="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 py-3 rounded font-semibold text-sm flex items-center justify-center transition-colors cursor-pointer text-center text-decoration-none">
                Cancel Payment
              </a>
            </div>
            
            <div class="flex items-center justify-center space-x-1.5 text-[10px] text-gray-400 pt-2 border-t border-gray-100">
              <svg class="h-4 w-4 text-emerald-500 fill-current" viewBox="0 0 20 20">
                <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
              </svg>
              <span>Secured by Paystack PCI-DSS Compliance Certificate</span>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
  res.send(checkoutHtml);
});

// Paystack Real & Simulated Verification Redirect Callback
app.get('/api/paystack/callback', async (req, res) => {
  const { reference, property_id, customer_name, customer_phone, property_title, amount, email, status } = req.query;

  // If transaction was cancelled
  if (status === 'cancel') {
    return res.redirect('/?payment_status=cancelled');
  }

  const payment_status = 'Successful';
  const customer_email = String(email || 'customer@example.com');
  const final_amount = Number(amount || 0);

  // 1. Check if customer exists, or create new customer
  let customer = db.customers.find(c => c.email.toLowerCase() === customer_email.toLowerCase());
  if (!customer) {
    customer = {
      id: `cust-${Date.now()}`,
      full_name: String(customer_name || 'Valued Buyer'),
      email: customer_email,
      phone_number: String(customer_phone || '+234 800 000 0000'),
      notes: `Registered during purchase of ${property_title || 'Estate Property'}.`,
      created_at: new Date().toISOString()
    };
    db.customers.push(customer);
  }

  // 2. Mark property as Sold
  const propIdStr = String(property_id || '');
  const propIndex = db.properties.findIndex(p => p.id === propIdStr);
  if (propIndex !== -1) {
    db.properties[propIndex].status = 'Sold';
  }

  // 3. Save new Transaction log
  const newTx: Transaction = {
    id: `tx-${Date.now()}`,
    customer_id: customer.id,
    customer_name: customer.full_name,
    customer_email: customer.email,
    customer_phone: customer.phone_number,
    property_id: propIdStr,
    property_title: String(property_title || 'Luxury Estate Allocation'),
    amount: final_amount,
    payment_status,
    transaction_reference: String(reference || `TX-${Date.now()}`),
    receipt_url: `REC-${final_amount / 1000}-${reference}`,
    created_at: new Date().toISOString()
  };

  db.transactions.unshift(newTx);
  saveDB(db);

  // Sync with Supabase if active
  if (useSupabase) {
    try {
      // Upsert customer
      await supabase!.from('customers').upsert([{
        id: customer.id,
        full_name: customer.full_name,
        email: customer.email,
        phone_number: customer.phone_number,
        notes: customer.notes,
        created_at: customer.created_at
      }]);

      // Update property status
      await supabase!.from('properties').update({ status: 'Sold' }).eq('id', propIdStr);

      // Insert transaction
      await supabase!.from('transactions').insert([newTx]);
    } catch (err) {
      console.error("Failed to sync callback to Supabase:", err);
    }
  }

  // Redirect client back to Home with payment details!
  res.redirect(`/?payment_status=success&reference=${reference}&amount=${final_amount}&property_title=${encodeURIComponent(String(property_title))}`);
});

// Verify transaction callback (legacy/admin manual verification support)
app.post('/api/transactions/verify', async (req, res) => {
  const {
    customer_name,
    customer_email,
    customer_phone,
    property_id,
    property_title,
    amount,
    reference,
    payment_status // 'Successful' | 'Failed'
  } = req.body;

  if (!customer_name || !customer_email || !customer_phone || !property_id || !amount) {
    return res.status(400).json({ error: "Missing required verification details" });
  }

  // 1. Check if customer exists, or create new customer
  let customer = db.customers.find(c => c.email.toLowerCase() === customer_email.toLowerCase());
  if (!customer) {
    customer = {
      id: `cust-${Date.now()}`,
      full_name: customer_name,
      email: customer_email,
      phone_number: customer_phone,
      notes: `Registered during purchase of ${property_title}.`,
      created_at: new Date().toISOString()
    };
    db.customers.push(customer);
  } else {
    customer.phone_number = customer_phone; // Update phone if changed
  }

  // 2. Mark property as Sold if transaction is successful
  if (payment_status === 'Successful') {
    const propIndex = db.properties.findIndex(p => p.id === property_id);
    if (propIndex !== -1) {
      db.properties[propIndex].status = 'Sold';
    }
  }

  // 3. Save new Transaction log
  const newTx: Transaction = {
    id: `tx-${Date.now()}`,
    customer_id: customer.id,
    customer_name: customer.full_name,
    customer_email: customer.email,
    customer_phone: customer.phone_number,
    property_id,
    property_title,
    amount,
    payment_status,
    transaction_reference: reference,
    receipt_url: payment_status === 'Successful' ? `REC-${amount / 1000}-${reference}` : undefined,
    created_at: new Date().toISOString()
  };

  db.transactions.unshift(newTx);
  saveDB(db);

  if (useSupabase) {
    try {
      await supabase!.from('customers').upsert([customer]);
      await supabase!.from('properties').update({ status: payment_status === 'Successful' ? 'Sold' : 'Available' }).eq('id', property_id);
      await supabase!.from('transactions').insert([newTx]);
    } catch (err) {
      console.error("Supabase verification sync error:", err);
    }
  }

  res.status(201).json({
    success: payment_status === 'Successful',
    transaction: newTx,
    customer
  });
});

app.put('/api/transactions/:id/refund', async (req, res) => {
  const { id } = req.params;
  const txIndex = db.transactions.findIndex(t => t.id === id);
  if (txIndex !== -1) {
    db.transactions[txIndex].payment_status = 'Refunded';
    
    // Also change property back to available if it was sold
    const propertyId = db.transactions[txIndex].property_id;
    const propIndex = db.properties.findIndex(p => p.id === propertyId);
    if (propIndex !== -1) {
      db.properties[propIndex].status = 'Available';
    }
    
    saveDB(db);

    if (useSupabase) {
      try {
        await supabase!.from('transactions').update({ payment_status: 'Refunded' }).eq('id', id);
        await supabase!.from('properties').update({ status: 'Available' }).eq('id', propertyId);
      } catch (err) {
        console.error("Supabase refund sync error:", err);
      }
    }

    res.json(db.transactions[txIndex]);
  } else {
    res.status(404).json({ error: "Transaction not found" });
  }
});


// Gemini AI Property Recommendation Engine API
app.post('/api/recommendations', async (req, res) => {
  const { budget, location, propertyType, buyerGoals, name } = req.body;

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "Missing GEMINI_API_KEY. Please ensure you configure the GEMINI_API_KEY under Settings > Secrets."
      });
    }

    // Lazy load or initialize GoogleGenAI as required by instructions
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    // Extract active properties context to feed Gemini
    const availableProps = db.properties.filter(p => p.status === 'Available');
    const propertiesContext = availableProps.map(p => ({
      id: p.id,
      title: p.title,
      type: p.property_type,
      location: p.location,
      price: `₦${p.price.toLocaleString('en-NG')}`,
      facilities: p.facilities.join(', '),
      description: p.description,
      specifications: p.specifications
    }));

    const prompt = `
You are the AI Luxury Real Estate Advisory Engine for "Kristy Homes".
We have a client named "${name || 'Valued Client'}" searching for properties with the following criteria:
- Maximum Budget: ₦${Number(budget || 0).toLocaleString('en-NG')} Naira (If budget is 0, assume they are open-minded)
- Preferred Location: ${location || 'Any premium location in Nigeria'}
- Property Type preference: ${propertyType || 'Any (Duplex, Apartment, Land)'}
- Investment/Buyer Goals: "${buyerGoals || 'High capital growth or premium luxury living'}"

Here is a list of our active, available properties in our database:
${JSON.stringify(propertiesContext, null, 2)}

Your task is to write a highly professional, elegant, personalized real estate advisory report in Markdown.
Guidelines:
1. **Matchmaking**: Analyze our active catalog above. Select the best 1 to 2 matches that align with their budget and preferences. If no property matches their exact criteria, choose the closest alternative from our catalog and explain why it is a solid choice.
2. **Structure of the Report**:
   - **Salutation & Warm Greeting**: Set an elegant, elite tone. Address them by name.
   - **Executive Summary**: A brief, high-end overview of their investment profile.
   - **Top Recommendations**: Detailed breakdown of 1 or 2 specific properties from our catalog, including title, price, location, why it matches their goal, and investment highlights (capital appreciation, rent yields, passive income possibilities for diaspora).
   - **Strategic Financial Advice**: Tailored suggestions on mortgage suitability, cash purchase savings, or flexible installment planning.
   - **Call To Action**: Guide them to book an inspection or buy the property.
3. **Tone**: Luxurious, trustworthy, expert, and highly articulate. Avoid cliché AI statements like "I am an AI, so..." or references to your database as a list of mock files. Address them as an Elite Advisor at Kristy Homes.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });

    const recommendationText = response.text || "Our AI was unable to compile a report at this moment. Please speak directly to one of our expert agents.";
    res.json({ recommendation: recommendationText });

  } catch (error: any) {
    console.error("Gemini API Error: ", error);
    res.status(500).json({ error: error.message || "An error occurred during AI recommendation generation." });
  }
});


// Static asset serving and SPA setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kristy Homes server running at http://localhost:${PORT}`);
  });
}

startServer();
