import { HubModel, IHub } from './hub.model';
import { HydratedDocument } from 'mongoose';
import { NotFoundError } from '../../core/apperrors/apperrors';

//#region ChatGPT -código price filter develop by ChatGPT.
const prices: Record<IHub['capacity'], number> = {
  '1-2': 100,
  '3-5': 250,
  '6-10': 5000,
};
//#endregion

export class HubService {

  async getAllHubs(): Promise<IHub[]> {
    return await HubModel.find().lean();
  }

  async getHubById(id: string): Promise<IHub> {
    const hub = await HubModel.findById(id).lean();
    if (!hub) throw new NotFoundError('Hub');
    return hub;
  }

  async createHub(hubData: IHub): Promise<HydratedDocument<IHub>> {
    const hub = new HubModel({ ...hubData, price: prices[hubData.capacity] });
    return await hub.save();
  }

  async updateHub(id: string, hubData: Partial<IHub>): Promise<IHub> {
    const updateData = { ...hubData };
    delete updateData.price;
    if (hubData.capacity !== undefined) {
      updateData.price = prices[hubData.capacity];
    }

    const updateHub = await HubModel.findByIdAndUpdate(id, updateData, {
      returnDocument: 'after', runValidators: true
    }).lean();
    if (!updateHub) throw new NotFoundError('Hub')

    return updateHub;
  }

  async deleteHub(id: string): Promise<IHub> {
    const deletedHub = await HubModel.findByIdAndDelete(id).lean();
    if (!deletedHub) throw new NotFoundError('Hub');
    return deletedHub;
  }

}