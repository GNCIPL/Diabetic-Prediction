import mongoose, { Schema, InferSchemaType } from 'mongoose';

const TemplateSchema = new Schema({
  name: { type: String, required: true, unique: true },
  category: { type: String, default: 'general' },
  subject: { type: String, required: true },
  body: { type: String, required: true },
  variables: { type: [String], default: [] },
}, { timestamps: true });

export type TemplateDoc = InferSchemaType<typeof TemplateSchema> & { _id: mongoose.Types.ObjectId };

export const TemplateModel = mongoose.model('Template', TemplateSchema);
