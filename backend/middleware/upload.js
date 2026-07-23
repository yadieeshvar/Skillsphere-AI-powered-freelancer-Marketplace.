const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

/**
 * Generic Cloudinary storage factory
 * @param {string} folder - Cloudinary folder
 * @param {string[]} allowedFormats - allowed file formats
 * @param {object} transformation - optional transformation object
 */
const createCloudinaryStorage = (folder, allowedFormats, transformation = null) => {
  const params = {
    folder: `skillsphere/${folder}`,
    allowed_formats: allowedFormats,
    resource_type: 'auto',
  };

  if (transformation) {
    params.transformation = transformation;
  }

  return new CloudinaryStorage({
    cloudinary,
    params,
  });
};

// --- Storage configurations ---

const imageStorage = createCloudinaryStorage(
  'images',
  ['jpg', 'jpeg', 'png', 'gif', 'webp'],
  [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto' }]
);

const fileStorage = createCloudinaryStorage(
  'files',
  ['pdf', 'doc', 'docx', 'txt', 'zip', 'rar', 'xlsx', 'pptx']
);

const resumeStorage = createCloudinaryStorage(
  'resumes',
  ['pdf', 'doc', 'docx']
);

const portfolioStorage = createCloudinaryStorage(
  'portfolio',
  ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf'],
  [{ width: 800, height: 600, crop: 'limit', quality: 'auto' }]
);

// --- File size limits ---

const FILE_SIZE_LIMITS = {
  image: 5 * 1024 * 1024,    // 5 MB
  file: 20 * 1024 * 1024,    // 20 MB
  resume: 10 * 1024 * 1024,  // 10 MB
  portfolio: 15 * 1024 * 1024, // 15 MB
};

// --- File filter factories ---

const createImageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpg, jpeg, png, gif, webp).'), false);
  }
};

const createDocFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'application/zip',
    'application/x-rar-compressed',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('File type not supported.'), false);
  }
};

const createResumeFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Resume must be a PDF or Word document.'), false);
  }
};

// --- Multer middleware exports ---

const uploadImage = multer({
  storage: imageStorage,
  limits: { fileSize: FILE_SIZE_LIMITS.image },
  fileFilter: createImageFilter,
});

const uploadFile = multer({
  storage: fileStorage,
  limits: { fileSize: FILE_SIZE_LIMITS.file },
  fileFilter: createDocFilter,
});

const uploadResume = multer({
  storage: resumeStorage,
  limits: { fileSize: FILE_SIZE_LIMITS.resume },
  fileFilter: createResumeFilter,
});

const uploadPortfolio = multer({
  storage: portfolioStorage,
  limits: { fileSize: FILE_SIZE_LIMITS.portfolio },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Portfolio items must be images or PDF files.'), false);
    }
  },
});

module.exports = { uploadImage, uploadFile, uploadResume, uploadPortfolio };
