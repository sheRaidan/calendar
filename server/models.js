import mongoose from 'mongoose';

const resumeItemSchema = new mongoose.Schema({
  activityName: { type: String, required: true, trim: true, maxlength: 100 },
  energy: { type: Number, required: true, min: 1, max: 3, validate: Number.isInteger },
  activityType: { type: String, required: true, enum: ["chore", "errand", "schoolwork"] },
  desc: { type: String, maxlength: 1000 }
}, { collection: 'resume_items', autoIndex: false });

export const ResumeItem = mongoose.models.ResumeItem || mongoose.model('ResumeItem', resumeItemSchema);

const dateItemSchema = new mongoose.Schema({
  task: { type: String, required: true, trim: true, maxlength: 100 },
  size: { type: Number, required: true, min: 1, max: 3, validate: Number.isInteger },
  date: {
    month: {type: Number, required: true, min: 0, max: 11, validate: Number.isInteger},
    day: {type: Number, required: true, min: 1, max: 31, validate: Number.isInteger}
  }
}, { collection: 'date_items', autoIndex: false });

export const DateItem = mongoose.models.DateItem || mongoose.model('DateItem', dateItemSchema);
