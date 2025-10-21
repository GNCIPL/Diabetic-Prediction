import mongoose, { Schema, InferSchemaType } from 'mongoose';

const EventItemSchema = new Schema({
  type: { type: String, enum: ['sent', 'open', 'click', 'report'], required: true },
  at: { type: Date, default: Date.now },
}, { _id: false });

const EmailEventSchema = new Schema({
  campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true },
  templateId: { type: Schema.Types.ObjectId, ref: 'Template', required: true },
  recipientEmail: { type: String, required: true },
  trackingId: { type: String, required: true, unique: true },
  targetUrl: { type: String, default: '' },
  events: { type: [EventItemSchema], default: [] },
  lastEvent: { type: String, default: 'sent' },
  sentAt: { type: Date, default: Date.now },
  openedAt: { type: Date, default: null },
  clickedAt: { type: Date, default: null },
}, { timestamps: true });

export type EmailEventDoc = InferSchemaType<typeof EmailEventSchema> & { _id: mongoose.Types.ObjectId };

export const EmailEventModel = mongoose.model('EmailEvent', EmailEventSchema);
