const mongoose = require('mongoose');
const slugify = require('slugify');

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: [100, 'Skill name cannot exceed 100 characters'],
      unique: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
    },
    icon: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// ===== Pre-save: Generate slug =====
skillSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

// ===== Indexes =====
skillSchema.index({ slug: 1 });
skillSchema.index({ category: 1 });
skillSchema.index({ isActive: 1 });

const Skill = mongoose.model('Skill', skillSchema);
module.exports = Skill;
