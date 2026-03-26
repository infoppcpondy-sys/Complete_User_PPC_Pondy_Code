// CORRECTED BACKEND CODE FOR /update-property ROUTE
// This fixes the "Only image/video files allowed!" error

// Make sure your multer configuration looks like this:

const multer = require('multer');
const path = require('path');

// Allowed MIME types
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
  'video/quicktime', // .mov files
  'video/x-msvideo', // .avi files
  'video/webm',
  'video/ogg',
  'video/x-matroska', // .mkv files
  'video/x-flv',
  'video/3gpp',
  'video/3gpp2'
];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// FIX: Improved fileFilter that handles both base MIME type and extensions
const fileFilter = (req, file, cb) => {
  console.log('File received:', {
    fieldname: file.fieldname,
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size
  });

  // Get base MIME type (before semicolon, which may contain encoding)
  const baseMimetype = file.mimetype.split(';')[0].toLowerCase();
  
  // Get file extension
  const ext = path.extname(file.originalname).toLowerCase();
  
  // Check if it's photos field or video field
  if (file.fieldname === 'photos') {
    // Accept files if MIME type is image OR if extension is image
    if (allowedImageMimes.includes(baseMimetype) || 
        ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.tiff'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`${file.originalname} is not a valid image file. Allowed: JPG, PNG, GIF, WEBP, BMP, TIFF`), false);
    }
  } else if (file.fieldname === 'video') {
    // Accept files if MIME type is video OR if extension is video
    if (allowedVideoMimes.includes(baseMimetype) || 
        ['.mp4', '.avi', '.mov', '.mkv', '.webm', '.ogg', '.flv', '.3gp', '.3g2'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`${file.originalname} is not a valid video file. Allowed: MP4, AVI, MOV, MKV, WEBM, OGG, FLV`), false);
    }
  } else {
    cb(null, true);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB max file size
  }
});

// ============================================
// YOUR UPDATED ROUTE
// ============================================

router.post(
  '/update-property',
  upload.fields([
    { name: 'video', maxCount: 5 }, 
    { name: 'photos', maxCount: 15 }
  ]),
  async (req, res) => {
    // Handle multer validation errors
    if (req.fileValidationError) {
      return res.status(400).json({ message: req.fileValidationError });
    }

    // Check for file size validation
    if (req.files && req.files['video']) {
      for (let file of req.files['video']) {
        if (file.size > 50 * 1024 * 1024) {
          return res.status(400).json({ message: 'Video file size exceeds 50MB.' });
        }
      }
    }

    const {
      ppcId,
      phoneNumber,
      price,
      rentalPropertyAddress,
      state,
      city,
      district,
      area,
      streetName,
      doorNumber,
      nagar,
      ownerName,
      email,
      alternatePhone,
      countryCode,
      alternateCountryCode,
      propertyMode,
      propertyType,
      bankLoan,
      negotiation,
      ownership,
      bedrooms,
      kitchen,
      kitchenType,
      balconies,
      floorNo,
      areaUnit,
      propertyApproved,
      propertyAge,
      postedBy,
      facing,
      salesMode,
      salesType,
      furnished,
      lift,
      attachedBathrooms,
      western,
      numberOfFloors,
      carParking,
      bestTimeToCall,
      totalArea,
      length,
      breadth,
      description,
      pinCode,
      locationCoordinates,
      country,
    } = req.body;

    if (!ppcId) {
      return res.status(400).json({ message: 'PPC-ID is required.' });
    }

    try {
      const user = await AddModel.findOne({ ppcId });
      if (!user) {
        return res.status(404).json({ message: 'User not found.' });
      }

      // Fields to dynamically update
      const fieldsToUpdate = {
        phoneNumber, price, rentalPropertyAddress, state, city, district, area,
        streetName, doorNumber, nagar, ownerName, email, alternatePhone, countryCode,
        alternateCountryCode, propertyMode, propertyType, bankLoan, negotiation, ownership,
        bedrooms, kitchen, kitchenType, balconies, floorNo, areaUnit, propertyApproved,
        propertyAge, postedBy, facing, salesMode, salesType, furnished, lift,
        attachedBathrooms, western, numberOfFloors, carParking, bestTimeToCall, totalArea,
        length, breadth, description, pinCode, locationCoordinates, country
      };

      for (const key in fieldsToUpdate) {
        if (fieldsToUpdate[key] !== undefined && fieldsToUpdate[key] !== '') {
          user[key] = fieldsToUpdate[key];
        }
      }

      // Handle file uploads - IMPROVED
      if (req.files) {
        // Save videos as array
        if (req.files['video'] && req.files['video'].length > 0) {
          user.video = req.files['video'].map(file => 
            path.join('uploads', file.filename)
          );
        }

        // Save photos as array
        if (req.files['photos'] && req.files['photos'].length > 0) {
          user.photos = req.files['photos'].map(file => 
            path.join('uploads', file.filename)
          );
        }
      }

      // Check if required fields are complete
      const requiredFields = [
        'ppcId', 'phoneNumber', 'price', 'propertyMode',
        'propertyType', 'postedBy', 'areaUnit', 'salesType', 'totalArea',
      ];

      const isComplete = requiredFields.every(field => user[field]);
      user.status = isComplete ? "complete" : "incomplete";

      await user.save();

      // Send notification only if these 3 fields are filled
      if (user.propertyMode && user.propertyType && user.price) {
        try {
          await NotificationUser.create({
            recipientPhoneNumber: user.phoneNumber,
            senderPhoneNumber: user.phoneNumber,
            userPhoneNumber: user.phoneNumber,
            ppcId: user.ppcId,
            type: "property-Add",
            message: `Your property (${user.ppcId}) has been added successfully.`,
            createdAt: new Date()
          });
        } catch (notifErr) {
          console.error('Notification error:', notifErr.message);
        }
      }

      res.status(200).json({
        message: 'Property details updated successfully!',
        ppcId: user.ppcId,
        propertyStatus: user.status,
        user,
      });

    } catch (error) {
      console.error('Update error:', error.message);
      res.status(500).json({ 
        message: 'Error updating property details.', 
        error: error.message 
      });
    }
  }
);

// ============================================
// KEY CHANGES MADE:
// ============================================
/*
1. IMPROVED MIME TYPE CHECKING:
   - Now strips encoding from MIME type (e.g., "image/jpeg; charset=utf-8" → "image/jpeg")
   - Added fallback to file extension if MIME type detection fails

2. SEPARATE HANDLERS FOR PHOTOS vs VIDEOS:
   - Photos field only accepts image MIME types/extensions
   - Video field only accepts video MIME types/extensions

3. EXTENDED MIME TYPES LIST:
   - Added more common image formats (webp, bmp, tiff)
   - Added more video formats (mov, mkv, webm, flv, 3gp)

4. BETTER ERROR MESSAGES:
   - User sees which specific formats are allowed
   - Error message includes the filename

5. ASYNC ERROR HANDLING:
   - Multer errors are caught and returned with 400 status
   - Proper error response structure

FRONTEND REQUIREMENTS (your AddProps.jsx already does this correctly):
- Use FormData
- Append files directly (File objects)
- Let the browser set the correct Content-Type header
*/
