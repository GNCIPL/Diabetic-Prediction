import mongoose, { Schema, InferSchemaType } from 'mongoose';

const RecipientSchema = new Schema({
  email: { type: String, required: true },
  variables: { type: Schema.Types.Mixed, default: {} },
}, { _id: false });

const CampaignSchema = new Schema({
  name: { type: String, required: true },
  templateId: { type: Schema.Types.ObjectId, ref: 'Template', required: true },
  sender: { type: String, default: 'Security Team <security@example.com>' },
  recipients: { type: [RecipientSchema], default: [] },
  scheduleAt: { type: Date, default: null },
  status: { type: String, enum: ['draft', 'scheduled', 'active', 'paused', 'completed'], default: 'draft' },
  metrics: {
    sent: { type: Number, default: 0 },
    opened: { type: Number, default: 0 },
    clicked: { type: Number, default: 0 },
    reported: { type: Number, default: 0 },
  },
}, { timestamps: true });

export type CampaignDoc = InferSchemaType<typeof CampaignSchema> & { _id: mongoose.Types.ObjectId };

export const CampaignModel = mongoose.model('Campaign', CampaignSchema);
