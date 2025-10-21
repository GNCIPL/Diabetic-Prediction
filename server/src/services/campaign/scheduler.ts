import cron from 'node-cron';
import { CampaignModel } from '../../models/Campaign.js';

export function startScheduler() {
  // check every minute for campaigns to activate
  cron.schedule('* * * * *', async () => {
    const now = new Date();
    await CampaignModel.updateMany(
      { status: 'scheduled', scheduleAt: { $lte: now } },
      { $set: { status: 'active' } }
    );
  });
}
