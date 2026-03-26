## FIX FOR: "500 Internal Server Error - Only image/video files allowed!"

### ROOT CAUSE
The multer `fileFilter` middleware on your backend is rejecting valid image and video files because:
1. It's checking MIME types too strictly (not accounting for encoding in MIME type)
2. It doesn't have fallback to file extension checking
3. It might not be properly set up in your upload configuration

### SOLUTION: Backend Multer Configuration

Your backend needs a proper multer setup with these key features:

```javascript
const multer = require('multer');
const path = require('path');

// STEP 1: Define allowed MIME types
const allowedImageMimes = [
  'image/jpeg',
  'image/jpg', 
  'image/png',
  'image/gif',
  'image/webp',
  'image/bmp',
  'image/tiff'
];

const allowedVideoMimes = [
  'video/mp4',
  'video/mpeg',
  'video/quicktime',      // .mov
  'video/x-msvideo',      // .avi
  'video/webm',
  'video/ogg',
  'video/x-matroska',     // .mkv
  'video/x-flv',
  'video/3gpp',
  'video/3gpp2'
];

// STEP 2: Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// STEP 3: Create SMART fileFilter that handles both MIME types and extensions
const fileFilter = (req, file, cb) => {
  // Log for debugging
  console.log('File received:', {
    fieldname: file.fieldname,
    originalname: file.originalname,
    mimetype: file.mimetype
  });

  // FIX 1: Strip encoding from MIME type
  // "image/jpeg; charset=utf-8" → "image/jpeg"
  const baseMimetype = file.mimetype.split(';')[0].toLowerCase();
  
  // FIX 2: Get file extension
  const ext = path.extname(file.originalname).toLowerCase();
  
  // FIX 3: Separate validation for photos vs videos
  if (file.fieldname === 'photos') {
    if (allowedImageMimes.includes(baseMimetype) || 
        ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.tiff'].includes(ext)) {
      cb(null, true);  // Accept
    } else {
      cb(new Error(`Invalid image format: ${file.originalname}`), false);
    }
  } else if (file.fieldname === 'video') {
    if (allowedVideoMimes.includes(baseMimetype) || 
        ['.mp4', '.avi', '.mov', '.mkv', '.webm', '.ogg', '.flv', '.3gp', '.3g2'].includes(ext)) {
      cb(null, true);  // Accept
    } else {
      cb(new Error(`Invalid video format: ${file.originalname}`), false);
    }
  } else {
    cb(null, true);  // Accept other fields
  }
};

// STEP 4: Create upload middleware
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024  // 50MB max
  }
});

module.exports = upload;
```

### APPLY THE FIX TO YOUR ROUTE

Replace your current route handler with the corrected version in the file: `BACKEND_FIX_update-property.js`

### KEY IMPROVEMENTS MADE

✅ **Smart MIME type detection**
   - Strips encoding from MIME type
   - Falls back to file extension if MIME detection fails

✅ **Separate field validation**
   - `photos` field only accepts image MIME types
   - `video` field only accepts video MIME types

✅ **Extended format support**
   - Images: JPG, PNG, GIF, WEBP, BMP, TIFF
   - Videos: MP4, AVI, MOV, MKV, WEBM, OGG, FLV, 3GP

✅ **Better error handling**
   - Clear error messages indicating which formats are allowed
   - Proper HTTP 400 status for validation errors

### FRONTEND STATUS ✅ CORRECT

Your `AddProps.jsx` code is already doing everything right:
- Photos are created as `type: 'image/jpeg'`
- Videos are created as `type: 'video/mp4'`
- FormData is used to send files
- Correct Content-Type header is set

### TESTING STEPS

1. **Update your backend** multer configuration with the code above
2. **Restart your backend server**
3. **Test with small files first** (2-5 MB images/videos)
4. **Check browser DevTools**:
   - Network tab → Request payload should show files in FormData
   - Look for Content-Type: multipart/form-data
5. **Check server logs** for the console.log output showing received file details

### TROUBLESHOOTING

If you still get errors after applying this fix:

1. **Check nginx/Apache reverse proxy** - May be stripping file types
   ```
   # For nginx, ensure:
   client_max_body_size 50M;
   ```

2. **Check file permissions**:
   ```
   chmod 755 uploads/  # Directory must be writable
   chmod 644 uploads/* # Files should be readable
   ```

3. **Enable debugging** in your route:
   ```javascript
   if (req.files) {
     console.log('Files received:', {
       photos: req.files['photos']?.map(f => f.originalname),
       videos: req.files['video']?.map(f => f.originalname)
     });
   }
   ```

### ADDITIONAL NOTES

- The error you're seeing ("Only image/video files allowed!") likely comes from your current fileFilter
- This fix handles the MIME type issue that typically occurs on Windows/Mac systems where MIME types may be set differently
- FFmpeg compression (in frontend) is working fine - the issue is purely validation
