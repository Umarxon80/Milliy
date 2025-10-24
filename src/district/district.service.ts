import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateDistrictDto } from "./dto/create-district.dto";
import { UpdateDistrictDto } from "./dto/update-district.dto";
import { InjectModel } from "@nestjs/mongoose";
import { Region } from "../region/schemas/region.schema";
import { Model } from "mongoose";
import { District } from "./schemas/district.schema";

@Injectable()
export class DistrictService {
  constructor(
    @InjectModel(Region.name) private readonly regionSchema: Model<Region>,
    @InjectModel(District.name) private readonly districtSchema: Model<District>
  ) {}
  async create(createDistrictDto: CreateDistrictDto) {
    const region_id = createDistrictDto.region_id;
    const region = await this.regionSchema.findById(region_id)
    if (!region) {
      throw new NotFoundException("Bunday region topilmadi")
    }
    const district= await this.districtSchema.create(createDistrictDto)
    region.districts.push(district)
    await region.save()
    return district
  }

  findAll() {
    return this.districtSchema.find().populate("region_id", "name -_id");
  }

  findOne(id: string) {
    return this.districtSchema.findById(id).populate("region_id", "name -_id");
  }

  update(id: string, updateDistrictDto: UpdateDistrictDto) {
    return `This action updates a #${id} district`;
  }

  remove(id: string){
    return `This action removes a #${id} district`;
  }
}
