import { BadRequestException, ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from "bcrypt"
import { Response } from 'express';
import { AdminService } from '../admin/admin.service';
import { Admin, AdminDocument } from '../admin/schemas/admin.schema';
import { CreateAdminDto } from '../admin/dto/create-admin.dto';
import { LoginDto } from '../admin/dto/login.dto';
@Injectable()
export class AuthService {
  constructor(
    private readonly adminService: AdminService,
    private readonly jwtService: JwtService
  ) {}

  private async generateTokens(admin: AdminDocument) {
    const payload = {
      id: admin._id,
      email: admin.email,
      is_active: admin.is_active,
      is_creator: admin.is_creator,
    };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.sign(payload, {
        secret: process.env.ACCESS_TOKEN_KEY,
        expiresIn: process.env.ACCESS_TOKEN_TIME as any,
      }),
      this.jwtService.sign(payload, {
        secret: process.env.REFRESH_TOKEN_KEY,
        expiresIn: process.env.REFRESH_TOKEN_TIME as any,
      }),
    ]);
    return { accessToken, refreshToken };
  }

  async registration(createAdminDto: CreateAdminDto) {
    const candidate = await this.adminService.findAdminbyEmail(
      createAdminDto.email
    );

    if (candidate) {
      throw new ConflictException("Such admin doesn't exists");
    }

    const newadmin = await this.adminService.create(createAdminDto);
    return newadmin;
  }

  async login(loginDto: LoginDto, res: Response) {
    const admin = await this.adminService.findAdminbyEmail(loginDto.email);
    
    
    if (!admin) {
      throw new UnauthorizedException("Email yoki parol noto'gri");
    }
    const verifyPassword = await bcrypt.compare(
      loginDto.password,
      admin.password
    );
    // console.log(verifyPassword);
    // ! missing for test !!!!!!!
    if (verifyPassword) {
      throw new UnauthorizedException("Email yoki parol noto'gri");
    }

    const { accessToken, refreshToken } = await this.generateTokens(admin);
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 7);
    admin.refresh_token = hashedRefreshToken;
    await admin.save();
    res.cookie("refreshToken", refreshToken, {
      maxAge: Number(process.env.COOKIE_TIME),
      httpOnly: true,
    });
    return {
      message: "admin loged in",
      id: admin.id,
      accessToken,
    };
  }

  async logout(refreshToken: string, res: Response) {
    const adminData = this.jwtService.verify(refreshToken,{secret: process.env.REFRESH_TOKEN_KEY})
    if (!adminData) {
      throw new ForbiddenException("admin not varified")
    }
    const admin = await this.adminService.findOne(adminData.id)
    if (!admin) {
      throw new BadRequestException("Wrong token")
    }
    admin.refresh_token=''
    await admin.save()

    res.clearCookie("refreshToken")

    const response={

    }
    return {
      message:"admin logged out seccessfully"
    }
  }
  

  async refreshToken(
    adminId:string,refresh_token:string , res:Response
  ){
    const decodedToken = await this.jwtService.decode(refresh_token);
    if (adminId !==decodedToken["id"]) {
      throw new ForbiddenException("Not authorized")
    }
    const admin = await this.adminService.findOne(adminId)
    if (!admin || !admin.refresh_token) {
      throw new ForbiddenException("Not authorized admin");
    }
    const tokenMatch = await bcrypt.compare(refresh_token, admin.refresh_token);

    if (!tokenMatch) {
      throw new ForbiddenException("Forbidden")
    }
    const {accessToken,refreshToken}= await this.generateTokens(admin)
    admin.refresh_token= await bcrypt.hash(refreshToken,7)
    await admin.save()
    res.cookie("refreshToken", refreshToken,{
      maxAge:Number(process.env.COOKIE_TIME),
      httpOnly:true
    })
    return {
    message:"admin refreshed",
    adminId:admin.id,
    accessToken:accessToken
    }
  }
  
}
