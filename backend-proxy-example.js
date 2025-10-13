// SyzyChat Backend Proxy for AWS App Runner
// Secure API key handling with rate limiting and monitoring

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['https://syzygyx.github.io'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);
app.use(express.json({ limit: '10mb' }));

// Your actual API key stored securely on the server
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// File upload configuration
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024; // 10MB default

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Allowed file types (whitelist approach for security)
const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
];

// Configure multer for file uploads
// Use a temporary location and move file to project directory after upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Store in temp directory first
    const tempDir = path.join(UPLOAD_DIR, 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    // Sanitize filename
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const uniquePrefix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniquePrefix + '-' + sanitizedName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: MAX_FILE_SIZE
  },
  fileFilter: (req, file, cb) => {
    // Validate file type
    if (ALLOWED_FILE_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} is not allowed`), false);
    }
  }
});

// Proxy endpoint for chat completions
app.post('/api/chat', async (req, res) => {
  try {
    const { message, model = 'openai/gpt-3.5-turbo', maxTokens = 1000 } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Add rate limiting, user authentication, etc. here
    // const user = authenticateUser(req);
    // await checkRateLimit(user);

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': req.get('origin') || 'https://syzygyx.github.io',
        'X-Title': 'SyzyChat'
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: message }],
        max_tokens: maxTokens,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return res.status(response.status).json({ 
        error: errorData.error?.message || 'API request failed' 
      });
    }

    const data = await response.json();
    
    if (data.choices && data.choices.length > 0) {
      res.json({
        message: data.choices[0].message.content,
        model: data.model,
        usage: data.usage
      });
    } else {
      res.status(500).json({ error: 'No response from AI model' });
    }

  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// File upload endpoint
app.post('/api/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const projectId = req.body.projectId || 'default';
    const projectDir = path.join(UPLOAD_DIR, projectId);
    
    // Create project directory if it doesn't exist
    if (!fs.existsSync(projectDir)) {
      fs.mkdirSync(projectDir, { recursive: true });
    }
    
    // Move file from temp to project directory
    const tempPath = req.file.path;
    const finalPath = path.join(projectDir, req.file.filename);
    fs.renameSync(tempPath, finalPath);
    
    res.json({
      success: true,
      file: {
        id: req.file.filename,
        originalName: req.file.originalname,
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype,
        projectId: projectId,
        uploadedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'File upload failed' });
  }
});

// Get files for a project
app.get('/api/files/:projectId', (req, res) => {
  try {
    const projectId = req.params.projectId;
    const projectDir = path.join(UPLOAD_DIR, projectId);

    if (!fs.existsSync(projectDir)) {
      return res.json({ files: [] });
    }

    const files = fs.readdirSync(projectDir).map(filename => {
      const filePath = path.join(projectDir, filename);
      const stats = fs.statSync(filePath);
      
      return {
        id: filename,
        filename: filename,
        size: stats.size,
        uploadedAt: stats.mtime.toISOString()
      };
    });

    res.json({ files });
  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json({ error: 'Failed to list files' });
  }
});

// Delete a file
app.delete('/api/files/:projectId/:fileId', (req, res) => {
  try {
    const { projectId, fileId } = req.params;
    const filePath = path.join(UPLOAD_DIR, projectId, fileId);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    fs.unlinkSync(filePath);
    res.json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

// Download a file
app.get('/api/files/:projectId/:fileId/download', (req, res) => {
  try {
    const { projectId, fileId } = req.params;
    const filePath = path.join(UPLOAD_DIR, projectId, fileId);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.download(filePath);
  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({ error: 'Failed to download file' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Secure proxy server running on port ${PORT}`);
});

// Usage in frontend:
// Instead of calling OpenRouter directly:
// fetch('/api/chat', { method: 'POST', body: JSON.stringify({ message: 'Hello' }) })