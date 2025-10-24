import { BadRequestException, Injectable } from "@nestjs/common";
import { CreateAdminDto } from "./dto/create-admin.dto";
import { UpdateAdminDto } from "./dto/update-admin.dto";
import { InjectModel } from "@nestjs/mongoose";
import { Admin } from "./schemas/admin.schema";
import mongoose, { Model } from "mongoose";

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(Admin.name) private readonly adminSchema: Model<Admin>
  ) {}
  create(createAdminDto: CreateAdminDto) {
    return this.adminSchema.create(createAdminDto);
  }

  findAll() {
    return this.adminSchema.find();
  }

  findOne(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new BadRequestException("Id noto'gri");
    }
    return this.adminSchema.findById(id);
  }
  async findAdminbyEmail(email: string) {
    const admin = await this.adminSchema.findOne({ email } );
    return admin
  }

  update(id: string, updateAdminDto: UpdateAdminDto) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new BadRequestException("Id noto'gri");
    }
    return this.adminSchema.findByIdAndUpdate(id, updateAdminDto);
  }

  remove(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new BadRequestException("Id noto'gri");
    }
    return this.adminSchema.findByIdAndDelete({ _id: id });
  }
}
