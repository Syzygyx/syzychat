# File Upload Feature Documentation

## Overview

SyzyChat now supports secure file uploads with project association. This feature allows users to upload files directly within project interfaces, with comprehensive validation, secure storage, and easy management.

## Features

✅ **Secure File Upload Endpoint** - RESTful API for file handling  
✅ **File Type Validation** - Whitelist-based approach for security  
✅ **File Size Limits** - Configurable limits (default 10MB)  
✅ **Project Association** - Organize files by project ID  
✅ **Drag & Drop Support** - Intuitive frontend interface  
✅ **File Management** - List, download, and delete files  
✅ **Filename Sanitization** - Prevent directory traversal attacks  
✅ **No Vulnerabilities** - Uses multer 2.0.2 (patched version)

## Backend API

### Endpoints

#### 1. Upload File
```
POST /api/upload
Content-Type: multipart/form-data
```

**Request:**
- `file` (required): The file to upload
- `projectId` (optional): Project identifier (default: "default")

**Response:**
```json
{
  "success": true,
  "file": {
    "id": "1760221266376-827127136-document.pdf",
    "originalName": "document.pdf",
    "filename": "1760221266376-827127136-document.pdf",
    "size": 1024,
    "mimetype": "application/pdf",
    "projectId": "project-123",
    "uploadedAt": "2025-10-11T22:21:06.379Z"
  }
}
```

#### 2. List Project Files
```
GET /api/files/:projectId
```

**Response:**
```json
{
  "files": [
    {
      "id": "1760221266376-827127136-document.pdf",
      "filename": "1760221266376-827127136-document.pdf",
      "size": 1024,
      "uploadedAt": "2025-10-11T22:21:06.378Z"
    }
  ]
}
```

#### 3. Download File
```
GET /api/files/:projectId/:fileId/download
```

Downloads the file with appropriate content-type headers.

#### 4. Delete File
```
DELETE /api/files/:projectId/:fileId
```

**Response:**
```json
{
  "success": true,
  "message": "File deleted successfully"
}
```

### Configuration

Environment variables for backend configuration:

```bash
# Upload directory (default: ./uploads)
UPLOAD_DIR=/path/to/uploads

# Maximum file size in bytes (default: 10MB)
MAX_FILE_SIZE=10485760

# Port for the server (default: 3000)
PORT=3000
```

### Supported File Types

The backend validates file types using a whitelist approach:

- **Images**: JPEG, PNG, GIF, WebP
- **Documents**: PDF, TXT, Markdown, CSV, JSON
- **Office Files**: DOCX, XLSX

## Frontend Usage

### SyzyChat Library API

#### Upload a File

```javascript
const chat = new SyzyChat({ 
    backendUrl: 'http://localhost:3000'
});

const fileInput = document.getElementById('fileInput');
const file = fileInput.files[0];

try {
    const result = await chat.uploadFile(file, 'project-123');
    console.log('File uploaded:', result.file.filename);
} catch (error) {
    console.error('Upload failed:', error);
}
```

#### List Project Files

```javascript
const files = await chat.getProjectFiles('project-123');
files.forEach(file => {
    console.log(`${file.filename} - ${file.size} bytes`);
});
```

#### Delete a File

```javascript
await chat.deleteFile('project-123', 'file-id-123');
console.log('File deleted');
```

#### Get Download URL

```javascript
const url = chat.getFileDownloadUrl('project-123', 'file-id-123');
window.open(url, '_blank');
```

### HTML/JavaScript Example

See `test-file-upload.html` for a complete working example with:
- Drag and drop interface
- File selection
- Upload progress
- File list display
- Download and delete actions

## Security Features

### 1. File Type Validation

Only whitelisted file types are accepted. Attempts to upload other file types are rejected with an error message.

```javascript
// Example rejection
{
  "error": "File type application/x-executable is not allowed"
}
```

### 2. File Size Limits

Files larger than the configured limit (default 10MB) are rejected:

```javascript
{
  "error": "File too large"
}
```

### 3. Filename Sanitization

Filenames are sanitized to prevent directory traversal and other attacks:
- Non-alphanumeric characters (except dots and hyphens) are replaced with underscores
- Unique prefix is added to prevent naming conflicts
- Example: `../../../etc/passwd` → `1760221266376-827127136-______etc_passwd`

### 4. Project-Based Isolation

Files are stored in project-specific directories, preventing cross-project access:
```
uploads/
├── project-123/
│   ├── file1.pdf
│   └── file2.jpg
├── project-456/
│   └── document.docx
└── default/
    └── image.png
```

## Testing

### Manual Testing

1. **Start the Backend Server**
```bash
cd /home/runner/work/syzychat/syzychat
npm install
node backend-proxy-example.js
```

2. **Open the Test Page**
```bash
# In another terminal, start a web server
python3 -m http.server 8080

# Navigate to: http://localhost:8080/test-file-upload.html
```

### Command Line Testing

```bash
# Upload a file
curl -X POST -F "file=@document.pdf" -F "projectId=test" \
  http://localhost:3000/api/upload

# List files
curl http://localhost:3000/api/files/test

# Download a file
curl http://localhost:3000/api/files/test/FILE_ID/download -o downloaded.pdf

# Delete a file
curl -X DELETE http://localhost:3000/api/files/test/FILE_ID
```

### Automated Testing

All security features have been tested:

✅ **File Upload** - Successfully uploads valid files  
✅ **Project Association** - Files stored in correct project directories  
✅ **File Type Validation** - Rejects invalid file types  
✅ **File Size Validation** - Rejects files > 10MB  
✅ **Filename Sanitization** - Prevents directory traversal  
✅ **File Listing** - Returns correct file lists per project  
✅ **File Download** - Serves files with correct content  
✅ **File Deletion** - Removes files and updates listings  

## Integration with Existing Features

The file upload feature integrates seamlessly with other SyzyChat features:

- **RAG System**: Upload documents to be processed for semantic search
- **Project Management**: Associate files with specific projects
- **Chat Interface**: Share files within conversations
- **Google Docs Integration**: Upload docs for processing

## Deployment

### Local Development

```bash
npm install
node backend-proxy-example.js
```

### AWS Lambda

The backend can be deployed to AWS Lambda using the existing deployment scripts. The file upload endpoints will work with Lambda's event structure.

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["node", "backend-proxy-example.js"]
```

### Environment Configuration

Create a `.env` file (not committed to git):

```bash
UPLOAD_DIR=/app/uploads
MAX_FILE_SIZE=10485760
PORT=3000
OPENROUTER_API_KEY=your-key-here
```

## Limitations and Future Enhancements

### Current Limitations

1. Files are stored on disk (no cloud storage integration yet)
2. No file compression or optimization
3. No virus scanning integration
4. No preview generation for images/documents

### Planned Enhancements

- [ ] Cloud storage integration (S3, Azure Blob, etc.)
- [ ] Image thumbnail generation
- [ ] PDF preview generation
- [ ] Virus scanning with ClamAV
- [ ] File compression and optimization
- [ ] Batch upload support
- [ ] Upload progress tracking
- [ ] File versioning
- [ ] Access control and permissions

## Troubleshooting

### Upload Fails with "File type not allowed"

**Solution**: Ensure the file type is in the whitelist. Check `ALLOWED_FILE_TYPES` in `backend-proxy-example.js`.

### Upload Fails with "File too large"

**Solution**: Either reduce file size or increase `MAX_FILE_SIZE` environment variable.

### Files Not Appearing in List

**Solution**: Check that you're querying the correct project ID. Files are project-specific.

### Permission Denied Errors

**Solution**: Ensure the uploads directory has write permissions:
```bash
chmod 755 uploads
```

## Support

For issues and questions:
- Check the main README.md for general SyzyChat documentation
- Review test-file-upload.html for working examples
- Open an issue on GitHub

## License

Same as SyzyChat - ISC License
